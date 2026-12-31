import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { SMS_SENDER, type SmsSender } from '../auth/sms/sms-sender.js';
import { normalizeRwandaPhone } from '../common/phone.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { RecurringFrequency } from '../generated/prisma/enums.js';
import { formatOrderNumber } from '../orders/orders.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.js';
import {
  BASKET_INCLUDE,
  isAvailable,
  type BasketWithDetails,
  type CreateRecurringBasketDto,
  type RecurringItemDto,
  type RecurringRunResultDto,
  type UpdateRecurringBasketDto,
} from './recurring.dto.js';
import {
  addDays,
  cutoffFor,
  firstDeliveryDate,
  isoWeekday,
  kigaliToday,
  nextDeliveryDate,
  parseDate,
} from './schedule.js';

/** A customer can keep this many baskets that aren't cancelled. */
const MAX_BASKETS = 10;
/** The furthest a pause can reach. */
const MAX_PAUSE_DAYS = 180;
const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

type Tx = Prisma.TransactionClient;
type Clock = () => Date;

export const RECURRING_CLOCK = Symbol('RECURRING_CLOCK');

/**
 * Repeating baskets. Each basket has at most one upcoming delivery. Before its
 * edit deadline the customer can change, skip or pause it. At the deadline
 * `runDue` turns it into an ordinary unpaid order at that day's prices and
 * plans the next one. The customer then pays that order like any other: no
 * payment authority is stored and nothing is charged automatically.
 */
@Injectable()
export class RecurringService {
  private readonly logger = new Logger('Recurring');

  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    @Inject(SMS_SENDER) private readonly sms: SmsSender,
    @Inject(RECURRING_CLOCK) private readonly clock: Clock,
  ) {}

  // --- Customer reads ------------------------------------------------------

  list(userId: string): Promise<BasketWithDetails[]> {
    return this.prisma.recurringBasket.findMany({
      where: { userId },
      include: BASKET_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async get(userId: string, id: string): Promise<BasketWithDetails> {
    const basket = await this.prisma.recurringBasket.findFirst({
      where: { id, userId },
      include: BASKET_INCLUDE,
    });
    if (!basket) throw new NotFoundException('Repeating basket not found.');
    return basket;
  }

  now(): Date {
    return this.clock();
  }

  // --- Customer changes ----------------------------------------------------

  async create(
    userId: string,
    dto: CreateRecurringBasketDto,
  ): Promise<BasketWithDetails> {
    const settings = await this.settings.get();
    if (!settings.weeklyBasketsEnabled) {
      throw new ConflictException(
        'Repeating baskets are not available right now.',
      );
    }
    const open = await this.prisma.recurringBasket.count({
      where: { userId, status: { not: 'cancelled' } },
    });
    if (open >= MAX_BASKETS) {
      throw new ConflictException(
        `You can have up to ${MAX_BASKETS} repeating baskets.`,
      );
    }
    const zone = await this.servedZone(dto.zoneId, dto.deliveryDay);
    const items = await this.checkItems(dto.items);
    const contactPhone = await this.contactPhone(userId, dto.contactPhone);

    const now = this.now();
    const date = firstDeliveryDate(
      now,
      dto.deliveryDay,
      settings.recurringCutoffHours,
    );
    const created = await this.prisma.recurringBasket.create({
      data: {
        userId,
        name: dto.name.trim(),
        frequency: dto.frequency,
        deliveryDay: dto.deliveryDay,
        zoneId: zone.id,
        address: dto.address.trim(),
        contactPhone,
        note: dto.note?.trim() || null,
        items: { create: items },
        deliveries: {
          create: {
            deliveryDate: date,
            cutoffAt: cutoffFor(date, settings.recurringCutoffHours),
            items: { create: items },
          },
        },
      },
      select: { id: true },
    });
    return this.get(userId, created.id);
  }

  /**
   * Changes apply to every future delivery. The upcoming one follows too while
   * it's still editable: its date moves with a new day or zone, and its items
   * follow unless the customer changed them for that delivery only.
   */
  async update(
    userId: string,
    id: string,
    dto: UpdateRecurringBasketDto,
  ): Promise<BasketWithDetails> {
    const basket = await this.openBasket(userId, id);
    const zoneId = dto.zoneId ?? basket.zoneId;
    const deliveryDay = dto.deliveryDay ?? basket.deliveryDay;
    const moved =
      zoneId !== basket.zoneId || deliveryDay !== basket.deliveryDay;
    if (moved) await this.servedZone(zoneId, deliveryDay);
    const items = dto.items ? await this.checkItems(dto.items) : undefined;
    const contactPhone =
      dto.contactPhone === undefined
        ? undefined
        : await this.contactPhone(userId, dto.contactPhone);
    const { recurringCutoffHours: cutoffHours } = await this.settings.get();
    const now = this.now();

    await this.prisma.$transaction(async (tx) => {
      await tx.recurringBasket.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          frequency: dto.frequency,
          deliveryDay,
          zoneId,
          address: dto.address?.trim(),
          contactPhone,
          note: dto.note === undefined ? undefined : dto.note.trim() || null,
        },
      });
      if (items) {
        await tx.recurringBasketItem.deleteMany({ where: { basketId: id } });
        await tx.recurringBasketItem.createMany({
          data: items.map((i) => ({ ...i, basketId: id })),
        });
      }

      const next = await this.editableUpcoming(tx, id, now);
      if (!next) return;
      if (moved) {
        const date = firstDeliveryDate(
          now,
          deliveryDay,
          cutoffHours,
          laterOf(
            await this.afterLastSettled(tx, id),
            basket.pausedUntil ?? undefined,
          ),
        );
        await tx.recurringDelivery.update({
          where: { id: next.id },
          data: { deliveryDate: date, cutoffAt: cutoffFor(date, cutoffHours) },
        });
      }
      if (items && !next.customised) {
        await this.replaceDeliveryItems(tx, next.id, items);
      }
    });
    return this.get(userId, id);
  }

  async pause(
    userId: string,
    id: string,
    untilText: string,
  ): Promise<BasketWithDetails> {
    const basket = await this.openBasket(userId, id);
    const now = this.now();
    const today = kigaliToday(now);
    const until = parseDate(untilText);
    if (!until || until <= today) {
      throw new BadRequestException('Choose a date after today.');
    }
    if (until > addDays(today, MAX_PAUSE_DAYS)) {
      throw new BadRequestException(
        `A pause can last up to ${MAX_PAUSE_DAYS} days.`,
      );
    }
    const { recurringCutoffHours: cutoffHours } = await this.settings.get();

    await this.prisma.$transaction(async (tx) => {
      await tx.recurringBasket.update({
        where: { id },
        data: { status: 'paused', pausedUntil: until },
      });
      const next = await this.editableUpcoming(tx, id, now);
      if (next && next.deliveryDate < until) {
        await tx.recurringDelivery.update({
          where: { id: next.id },
          data: { status: 'skipped', reason: 'paused' },
        });
        await this.planNext(
          tx,
          basket,
          next.deliveryDate,
          now,
          cutoffHours,
          until,
        );
      }
    });
    return this.get(userId, id);
  }

  /** Back to active. An editable upcoming delivery moves to the earliest date. */
  async resume(userId: string, id: string): Promise<BasketWithDetails> {
    const basket = await this.openBasket(userId, id);
    if (basket.status !== 'paused') return this.get(userId, id);
    const now = this.now();
    const { recurringCutoffHours: cutoffHours } = await this.settings.get();

    await this.prisma.$transaction(async (tx) => {
      await tx.recurringBasket.update({
        where: { id },
        data: { status: 'active', pausedUntil: null },
      });
      const next = await this.editableUpcoming(tx, id, now);
      if (!next) return;
      const date = firstDeliveryDate(
        now,
        basket.deliveryDay,
        cutoffHours,
        await this.afterLastSettled(tx, id),
      );
      if (date < next.deliveryDate) {
        await tx.recurringDelivery.update({
          where: { id: next.id },
          data: { deliveryDate: date, cutoffAt: cutoffFor(date, cutoffHours) },
        });
      }
    });
    return this.get(userId, id);
  }

  async cancel(
    userId: string,
    id: string,
    reason?: string,
  ): Promise<BasketWithDetails> {
    await this.openBasket(userId, id);
    const now = this.now();
    await this.prisma.$transaction(async (tx) => {
      await tx.recurringBasket.update({
        where: { id },
        data: {
          status: 'cancelled',
          pausedUntil: null,
          cancelledAt: now,
          cancelReason: reason?.trim() || null,
        },
      });
      // A delivery already past its deadline is skipped by the next run.
      await tx.recurringDelivery.updateMany({
        where: { basketId: id, status: 'upcoming', cutoffAt: { gt: now } },
        data: { status: 'skipped', reason: 'cancelled' },
      });
    });
    return this.get(userId, id);
  }

  /** Changes the items of one delivery only (WB-010). */
  async setDeliveryItems(
    userId: string,
    deliveryId: string,
    input: RecurringItemDto[],
  ): Promise<BasketWithDetails> {
    const delivery = await this.editableDelivery(userId, deliveryId);
    const items = await this.checkItems(input);
    await this.prisma.$transaction(async (tx) => {
      await this.replaceDeliveryItems(tx, delivery.id, items);
      await tx.recurringDelivery.update({
        where: { id: delivery.id },
        data: { customised: true },
      });
    });
    return this.get(userId, delivery.basketId);
  }

  /** Skips one delivery and plans the one after (WB-011). */
  async skip(userId: string, deliveryId: string): Promise<BasketWithDetails> {
    const delivery = await this.editableDelivery(userId, deliveryId);
    const basket = delivery.basket;
    const now = this.now();
    const { recurringCutoffHours: cutoffHours } = await this.settings.get();
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.recurringDelivery.updateMany({
        where: { id: delivery.id, status: 'upcoming', cutoffAt: { gt: now } },
        data: { status: 'skipped', reason: 'customer' },
      });
      if (claimed.count === 0) throw deadlinePassed();
      await this.planNext(
        tx,
        basket,
        delivery.deliveryDate,
        now,
        cutoffHours,
        basket.pausedUntil ?? undefined,
      );
    });
    return this.get(userId, basket.id);
  }

  // --- The scheduled run ---------------------------------------------------

  /**
   * Ends finished pauses, sends review reminders, and turns every delivery
   * past its deadline into an order. Safe to run on several servers at once:
   * each delivery is locked while it's handled.
   */
  async runDue(): Promise<RecurringRunResultDto> {
    const now = this.now();
    const settings = await this.settings.get();
    const result: RecurringRunResultDto = {
      ordered: 0,
      skipped: 0,
      missed: 0,
      reminded: 0,
      resumed: 0,
    };

    const resumed = await this.prisma.recurringBasket.updateMany({
      where: { status: 'paused', pausedUntil: { lte: kigaliToday(now) } },
      data: { status: 'active', pausedUntil: null },
    });
    result.resumed = resumed.count;

    if (settings.reminderHours > 0) {
      result.reminded = await this.sendReminders(now, settings.reminderHours);
    }

    const due = await this.prisma.recurringDelivery.findMany({
      where: { status: 'upcoming', cutoffAt: { lte: now } },
      select: { id: true },
      orderBy: { cutoffAt: 'asc' },
      take: 200,
    });
    for (const { id } of due) {
      try {
        const outcome = await this.processDelivery(
          id,
          now,
          settings.recurringCutoffHours,
        );
        if (outcome) result[outcome] += 1;
      } catch (e) {
        this.logger.error(`delivery ${id} failed: ${String(e)}`);
      }
    }
    return result;
  }

  private async processDelivery(
    id: string,
    now: Date,
    cutoffHours: number,
  ): Promise<'ordered' | 'skipped' | 'missed' | null> {
    const done = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM recurring_deliveries
        WHERE id = ${id}::uuid AND status = 'upcoming'
        FOR UPDATE SKIP LOCKED`;
      if (locked.length === 0) return null; // another server has it

      // Loaded step by step: Prisma runs the branches of one nested include
      // in parallel, which a single transaction connection shouldn't do.
      const delivery = await tx.recurringDelivery.findUniqueOrThrow({
        where: { id },
      });
      const row = await tx.recurringBasket.findUniqueOrThrow({
        where: { id: delivery.basketId },
        include: { zone: true },
      });
      const user = await tx.user.findUniqueOrThrow({
        where: { id: row.userId },
        select: { phone: true },
      });
      const items = await tx.recurringDeliveryItem.findMany({
        where: { deliveryId: id },
        include: {
          product: { include: { category: { select: { active: true } } } },
        },
      });
      const d = { ...delivery, basket: { ...row, user }, items };
      const basket = d.basket;
      if (basket.status === 'cancelled') {
        await tx.recurringDelivery.update({
          where: { id },
          data: { status: 'skipped', reason: 'cancelled' },
        });
        return {
          outcome: 'skipped' as const,
          basket,
          delivery: d,
          order: null,
        };
      }

      // Settle this delivery first: a basket has only one upcoming at a time.
      // A pause that started after this deadline doesn't stop it; the next
      // delivery is planned after the pause.
      const settled = await this.settle(tx, d);
      const pausedUntil =
        basket.status === 'paused'
          ? (basket.pausedUntil ?? undefined)
          : undefined;
      await this.planNext(
        tx,
        basket,
        d.deliveryDate,
        now,
        cutoffHours,
        pausedUntil,
      );
      return { ...settled, basket, delivery: d };
    });
    if (!done) return null;

    // Texts go after the commit, and a failed text never undoes the order.
    const { basket, delivery, order } = done;
    const when = formatDay(delivery.deliveryDate);
    if (order) {
      await this.text(
        basket.user.phone,
        `Smart Market: your "${basket.name}" order ${formatOrderNumber(order.number)} for ${when} is ready. ` +
          `Total RWF ${order.totalRwf.toLocaleString('en-US')}. Open the app to pay.`,
      );
    } else if (done.outcome === 'missed') {
      await this.text(
        basket.user.phone,
        `Smart Market: we couldn't prepare your "${basket.name}" delivery for ${when}. ` +
          'Open the app to see why and check your next delivery.',
      );
    }
    return done.outcome;
  }

  /** Creates the order for a due delivery, or records why there's none. */
  private async settle(
    tx: Tx,
    d: Prisma.RecurringDeliveryGetPayload<{
      include: {
        basket: { include: { zone: true } };
        items: {
          include: {
            product: { include: { category: { select: { active: true } } } };
          };
        };
      };
    }>,
  ): Promise<{
    outcome: 'ordered' | 'missed';
    order: { id: string; number: number; totalRwf: number } | null;
  }> {
    const basket = d.basket;
    const zone = basket.zone;
    const miss = async (reason: string) => {
      await tx.recurringDelivery.update({
        where: { id: d.id },
        data: { status: 'missed', reason },
      });
      return { outcome: 'missed' as const, order: null };
    };
    if (
      !zone.active ||
      !zone.deliveryDays.includes(isoWeekday(d.deliveryDate))
    ) {
      return miss('zone_unavailable');
    }
    const available = d.items.filter((i) => isAvailable(i.product));
    if (available.length === 0) return miss('nothing_available');

    const lines = available.map(({ product: p, quantity }) => ({
      productId: p.id,
      supplierId: p.supplierId,
      productName: p.name,
      unit: p.unit,
      unitPriceRwf: p.priceRwf,
      quantity,
      lineTotalRwf: p.priceRwf * quantity,
    }));
    const subtotalRwf = lines.reduce((sum, l) => sum + l.lineTotalRwf, 0);
    const order = await tx.order.create({
      data: {
        userId: basket.userId,
        subtotalRwf,
        deliveryFeeRwf: zone.feeRwf,
        totalRwf: subtotalRwf + zone.feeRwf,
        zoneId: zone.id,
        zoneName: zone.name,
        address: basket.address,
        contactPhone: basket.contactPhone,
        note: basket.note,
        deliveryDate: d.deliveryDate,
        deliveryStatus: 'scheduled',
        lines: { create: lines },
      },
      select: { id: true, number: true, totalRwf: true },
    });
    await tx.recurringDelivery.update({
      where: { id: d.id },
      data: {
        status: 'ordered',
        orderId: order.id,
        leftOut: d.items
          .filter((i) => !isAvailable(i.product))
          .map((i) => i.product.name)
          .sort(),
      },
    });
    return { outcome: 'ordered', order };
  }

  private async sendReminders(now: Date, hours: number): Promise<number> {
    const due = await this.prisma.recurringDelivery.findMany({
      where: {
        status: 'upcoming',
        reminderSentAt: null,
        cutoffAt: { gt: now, lte: new Date(now.getTime() + hours * 3_600_000) },
        basket: { status: 'active' },
      },
      include: {
        basket: { select: { name: true, user: { select: { phone: true } } } },
      },
      take: 500,
    });
    let sent = 0;
    for (const d of due) {
      const claimed = await this.prisma.recurringDelivery.updateMany({
        where: { id: d.id, reminderSentAt: null },
        data: { reminderSentAt: now },
      });
      if (claimed.count === 0) continue;
      await this.text(
        d.basket.user.phone,
        `Smart Market: your "${d.basket.name}" delivery is on ${formatDay(d.deliveryDate)}. ` +
          `Change or skip it before ${formatMoment(d.cutoffAt)}.`,
      );
      sent += 1;
    }
    return sent;
  }

  private async text(phone: string, message: string): Promise<void> {
    try {
      await this.sms.send(phone, message);
    } catch (e) {
      this.logger.warn(`SMS failed: ${String(e)}`);
    }
  }

  // --- Helpers -------------------------------------------------------------

  /**
   * Plans the delivery after `previous`, holding the basket's current items.
   * If the customer changed the delivery day since, the rhythm restarts on the
   * new day.
   */
  private async planNext(
    tx: Tx,
    basket: { id: string; frequency: RecurringFrequency; deliveryDay: number },
    previous: Date,
    now: Date,
    cutoffHours: number,
    notBefore?: Date,
  ): Promise<void> {
    const date =
      isoWeekday(previous) === basket.deliveryDay
        ? nextDeliveryDate(
            previous,
            basket.frequency,
            now,
            cutoffHours,
            notBefore,
          )
        : firstDeliveryDate(
            now,
            basket.deliveryDay,
            cutoffHours,
            laterOf(addDays(previous, 1), notBefore),
          );
    const items = await tx.recurringBasketItem.findMany({
      where: { basketId: basket.id },
      select: { productId: true, quantity: true },
    });
    await tx.recurringDelivery.create({
      data: {
        basketId: basket.id,
        deliveryDate: date,
        cutoffAt: cutoffFor(date, cutoffHours),
        items: { create: items },
      },
    });
  }

  private async openBasket(userId: string, id: string) {
    const basket = await this.prisma.recurringBasket.findFirst({
      where: { id, userId },
    });
    if (!basket) throw new NotFoundException('Repeating basket not found.');
    if (basket.status === 'cancelled') {
      throw new ConflictException('This repeating basket was cancelled.');
    }
    return basket;
  }

  /** The day after the latest delivery already skipped, missed or ordered. */
  private async afterLastSettled(tx: Tx, basketId: string): Promise<Date> {
    const last = await tx.recurringDelivery.findFirst({
      where: { basketId, status: { not: 'upcoming' } },
      orderBy: { deliveryDate: 'desc' },
      select: { deliveryDate: true },
    });
    return last ? addDays(last.deliveryDate, 1) : new Date(0);
  }

  private editableUpcoming(tx: Tx, basketId: string, now: Date) {
    return tx.recurringDelivery.findFirst({
      where: { basketId, status: 'upcoming', cutoffAt: { gt: now } },
    });
  }

  private async editableDelivery(userId: string, deliveryId: string) {
    const delivery = await this.prisma.recurringDelivery.findFirst({
      where: { id: deliveryId, basket: { userId } },
      include: { basket: true },
    });
    if (!delivery) throw new NotFoundException('Delivery not found.');
    if (delivery.basket.status === 'cancelled') {
      throw new ConflictException('This repeating basket was cancelled.');
    }
    if (delivery.status !== 'upcoming' || delivery.cutoffAt <= this.now()) {
      throw deadlinePassed();
    }
    return delivery;
  }

  private async replaceDeliveryItems(
    tx: Tx,
    deliveryId: string,
    items: RecurringItemDto[],
  ): Promise<void> {
    await tx.recurringDeliveryItem.deleteMany({ where: { deliveryId } });
    await tx.recurringDeliveryItem.createMany({
      data: items.map((i) => ({ ...i, deliveryId })),
    });
  }

  private async servedZone(zoneId: string, day: number) {
    const zone = await this.prisma.deliveryZone.findFirst({
      where: { id: zoneId, active: true },
    });
    if (!zone) throw new BadRequestException('We do not deliver to that zone.');
    if (!zone.deliveryDays.includes(day)) {
      const days = [...zone.deliveryDays]
        .sort((a, b) => a - b)
        .map((d) => DAY_NAMES[d - 1]);
      throw new BadRequestException(
        days.length
          ? `We deliver to ${zone.name} on ${days.join(', ')}. Choose one of those days.`
          : `Repeating deliveries to ${zone.name} aren't scheduled yet.`,
      );
    }
    return zone;
  }

  /**
   * Products must exist and not be switched off. Out of stock is fine: it may
   * be back by the deadline, and it's left out of the order if not.
   */
  private async checkItems(
    items: RecurringItemDto[],
  ): Promise<RecurringItemDto[]> {
    const ids = items.map((i) => i.productId);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('Each product can be listed only once.');
    }
    const found = await this.prisma.product.findMany({
      where: { id: { in: ids }, active: true, category: { active: true } },
      select: { id: true },
    });
    if (found.length !== ids.length) {
      throw new BadRequestException(
        'Some products are no longer sold. Remove them and try again.',
      );
    }
    return items.map(({ productId, quantity }) => ({ productId, quantity }));
  }

  private async contactPhone(userId: string, input?: string): Promise<string> {
    if (input) {
      const phone = normalizeRwandaPhone(input);
      if (!phone) {
        throw new BadRequestException(
          'Enter a Rwandan mobile number for the driver.',
        );
      }
      return phone;
    }
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { phone: true },
    });
    return user.phone;
  }
}

function deadlinePassed() {
  return new ConflictException(
    'The edit deadline for this delivery has passed. Changes apply from the next one.',
  );
}

function laterOf(a: Date, b?: Date): Date {
  return b && b > a ? b : a;
}

const DAY_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const MOMENT_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Kigali',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

/** "Fri 25 Dec" for a delivery date. */
export function formatDay(date: Date): string {
  return DAY_FORMAT.format(date);
}

/** "Wed 23 Dec, 00:00" in Kigali time. */
export function formatMoment(at: Date): string {
  return MOMENT_FORMAT.format(at);
}
