import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { SMS_SENDER, type SmsSender } from '../auth/sms/sms-sender.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { maskPhone, normalizeRwandaPhone } from '../common/phone.js';
import { rethrowAsHttp } from '../common/prisma-errors.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { DeliveryStatus, OrderStatus } from '../generated/prisma/enums.js';
import { formatOrderNumber } from '../orders/orders.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  addDays,
  kigaliToday,
  parseDate,
  toDateString,
} from '../recurring/schedule.js';
import type {
  AddDriverDto,
  AdminDriverDto,
  BoardDto,
  CreateRunDto,
  FailStopDto,
  LocationBatchDto,
  LocationDto,
  LocationResultDto,
  RunDto,
  StopOrderDto,
  TimelineStepDto,
  TrackingDto,
} from './dispatch.dto.js';
import {
  newDeliveryCode,
  nextOpenStop,
  stopsBefore,
  tripView,
} from './tracking.js';

export const DISPATCH_CLOCK = Symbol('DISPATCH_CLOCK');
type Clock = () => Date;

/** Orders that can go on a run: paid, not finished, not on another run. */
const READY: Prisma.OrderWhereInput = {
  status: { notIn: ['cancelled', 'completed'] },
  paymentStatus: 'paid',
  deliveryStatus: {
    in: ['not_scheduled', 'scheduled', 'failed_attempt', 'returned'],
  },
};

const ORDER_FOR_STOP = {
  user: { select: { name: true } },
  lines: { select: { quantity: true } },
} as const;

const RUN_INCLUDE = {
  driver: { select: { id: true, name: true, phone: true } },
  stops: {
    orderBy: { position: 'asc' },
    include: { order: { include: ORDER_FOR_STOP } },
  },
} as const satisfies Prisma.DeliveryRunInclude;

type RunWithDetails = Prisma.DeliveryRunGetPayload<{
  include: typeof RUN_INCLUDE;
}>;
type OrderForStop = Prisma.OrderGetPayload<{ include: typeof ORDER_FOR_STOP }>;

/** Delivery statuses that mean "a driver has it now". */
const WITH_DRIVER: DeliveryStatus[] = ['assigned', 'out_for_delivery'];
const HANDED_OVER: DeliveryStatus[] = [
  'assigned',
  'out_for_delivery',
  'delivered',
  'failed_attempt',
  'returned',
];

/**
 * Dispatch (ADM-028 to ADM-035, ADM-055), the driver app (DLV-001 to DLV-011)
 * and customer tracking (DL-010 to DL-018).
 *
 * The order's delivery status follows its stop: assigned when put on a run,
 * out_for_delivery when the trip starts, delivered or failed_attempt at the
 * door, returned when a trip ends with it undelivered. Order status becomes
 * completed on delivery; payment status is never touched here.
 */
@Injectable()
export class DispatchService {
  private readonly logger = new Logger('Dispatch');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(SMS_SENDER) private readonly sms: SmsSender,
    @Inject(DISPATCH_CLOCK) private readonly clock: Clock,
    private readonly notifications: NotificationsService,
  ) {}

  now(): Date {
    return this.clock();
  }

  /* ── Drivers (ADM-031) ─────────────────────────────────────────────── */

  async drivers(): Promise<AdminDriverDto[]> {
    const today = kigaliToday(this.now());
    const drivers = await this.prisma.user.findMany({
      where: { role: 'driver' },
      orderBy: [{ name: 'asc' }, { phone: 'asc' }],
      select: {
        id: true,
        name: true,
        phone: true,
        deliveryRuns: {
          where: { OR: [{ date: today }, { status: 'on_trip' }] },
          select: { date: true, status: true },
        },
      },
    });
    return drivers.map((d) => ({
      id: d.id,
      name: d.name,
      phone: d.phone,
      runsToday: d.deliveryRuns.filter(
        (r) => r.date.getTime() === today.getTime(),
      ).length,
      onTrip: d.deliveryRuns.some((r) => r.status === 'on_trip'),
    }));
  }

  /** Gives an account the driver role, creating it if the number is new. */
  async addDriver(dto: AddDriverDto): Promise<AdminDriverDto> {
    const phone = normalizeRwandaPhone(dto.phone);
    if (!phone) throw new BadRequestException('Enter a Rwandan mobile number.');
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (
      existing &&
      existing.role !== 'customer' &&
      existing.role !== 'driver'
    ) {
      throw new ConflictException(
        `This number belongs to an ${existing.role} account.`,
      );
    }
    const user = await this.prisma.user.upsert({
      where: { phone },
      create: {
        phone,
        name: dto.name.trim(),
        role: 'driver',
        onboardedAt: this.now(),
      },
      update: { role: 'driver', name: dto.name.trim() },
    });
    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      runsToday: 0,
      onTrip: false,
    };
  }

  /** Takes the driver role away. Refused while they have trips to do. */
  async removeDriver(id: string): Promise<void> {
    const user = await this.prisma.user.findFirst({
      where: { id, role: 'driver' },
    });
    if (!user) throw new NotFoundException('Driver not found.');
    const open = await this.prisma.deliveryRun.count({
      where: { driverId: id, status: { not: 'finished' } },
    });
    if (open > 0) {
      throw new ConflictException(
        'This driver still has trips. Finish or delete them first.',
      );
    }
    await this.prisma.user.update({
      where: { id },
      data: { role: 'customer' },
    });
  }

  /* ── Dispatch board (ADM-029, ADM-030, ADM-033) ─────────────────────── */

  async board(dateText?: string): Promise<BoardDto> {
    const date = dateText ? this.parseDay(dateText) : kigaliToday(this.now());
    const ready = await this.prisma.order.findMany({
      where: {
        ...READY,
        OR: [{ deliveryDate: null }, { deliveryDate: { lte: date } }],
      },
      include: ORDER_FOR_STOP,
      orderBy: [{ zoneName: 'asc' }, { createdAt: 'asc' }],
      take: 500,
    });
    const runs = await this.prisma.deliveryRun.findMany({
      where: { date },
      include: RUN_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
    return {
      date: toDateString(date),
      ready: ready.map(toStopOrder),
      runs: await this.withLocations(runs),
      drivers: await this.drivers(),
    };
  }

  /** Trips on the road now, with each driver's last position (ADM-055). */
  async fleet(): Promise<RunDto[]> {
    const runs = await this.prisma.deliveryRun.findMany({
      where: { status: 'on_trip' },
      include: RUN_INCLUDE,
      orderBy: { startedAt: 'asc' },
    });
    return this.withLocations(runs);
  }

  async createRun(dto: CreateRunDto): Promise<RunDto> {
    const date = this.parseDay(dto.date);
    if (date < kigaliToday(this.now())) {
      throw new BadRequestException('Choose today or a later day.');
    }
    const driver = await this.prisma.user.findFirst({
      where: { id: dto.driverId, role: 'driver' },
    });
    if (!driver) throw new BadRequestException('Choose one of your drivers.');

    let runId = '';
    try {
      await this.prisma.$transaction(async (tx) => {
        const run = await tx.deliveryRun.create({
          data: { driverId: driver.id, date },
        });
        runId = run.id;
        await this.putStops(tx, run.id, date, dto.orderIds);
      });
    } catch (e) {
      rethrowAsHttp(e, {
        unique: 'One of these orders is already on another trip.',
      });
    }
    return this.runDto(runId);
  }

  /** Replaces the stops of a trip that hasn't started (add, remove, reorder). */
  async setStops(runId: string, orderIds: string[]): Promise<RunDto> {
    try {
      await this.prisma.$transaction(async (tx) => {
        const run = await this.lockPlannedRun(tx, runId);
        const old = await tx.deliveryStop.findMany({
          where: { runId },
          select: { orderId: true },
        });
        await tx.deliveryStop.deleteMany({ where: { runId } });
        // Release every old stop; the ones that stay are put back just below.
        await this.release(
          tx,
          old.map((s) => s.orderId),
        );
        await this.putStops(tx, runId, run.date, orderIds);
      });
    } catch (e) {
      rethrowAsHttp(e, {
        unique: 'One of these orders is already on another trip.',
      });
    }
    return this.runDto(runId);
  }

  async deleteRun(runId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.lockPlannedRun(tx, runId);
      const stops = await tx.deliveryStop.findMany({
        where: { runId },
        select: { orderId: true },
      });
      await tx.deliveryRun.delete({ where: { id: runId } });
      await this.release(
        tx,
        stops.map((s) => s.orderId),
      );
    });
  }

  /** confirmed, procuring (being sourced) or packed. Completed comes from delivery. */
  async setOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const res = await this.prisma.order.updateMany({
      where: { id: orderId, status: { notIn: ['cancelled', 'completed'] } },
      data: { status },
    });
    if (res.count === 0) {
      const exists = await this.prisma.order.count({ where: { id: orderId } });
      if (!exists) throw new NotFoundException('Order not found.');
      throw new ConflictException(
        'This order is already completed or cancelled.',
      );
    }
  }

  /* ── Driver app ─────────────────────────────────────────────────────── */

  /** Today's trips, any trip still on the road, and the next week's planned ones (DLV-002). */
  async driverRuns(driverId: string): Promise<RunDto[]> {
    const today = kigaliToday(this.now());
    const runs = await this.prisma.deliveryRun.findMany({
      where: {
        driverId,
        OR: [
          { date: today },
          { status: 'on_trip' },
          { status: 'planned', date: { gte: today, lte: addDays(today, 7) } },
        ],
      },
      include: RUN_INCLUDE,
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });
    return this.withLocations(runs);
  }

  async driverRun(driverId: string, runId: string): Promise<RunDto> {
    await this.ownRun(driverId, runId);
    return this.runDto(runId);
  }

  /** DLV-010: the trip starts; every customer on it gets the delivery code by SMS. */
  async startRun(driverId: string, runId: string): Promise<RunDto> {
    const run = await this.ownRun(driverId, runId);
    if (run.status === 'finished')
      throw new ConflictException('This trip has finished.');
    if (run.status === 'planned') {
      if (run.date > kigaliToday(this.now())) {
        throw new ConflictException('This trip is for a later day.');
      }
      const started = await this.prisma.$transaction(async (tx) => {
        const res = await tx.deliveryRun.updateMany({
          where: { id: runId, status: 'planned' },
          data: { status: 'on_trip', startedAt: this.now() },
        });
        if (res.count === 0) return false; // a retry started it a moment ago
        const stops = await tx.deliveryStop.findMany({
          where: { runId, outcome: null },
          select: { orderId: true },
        });
        await tx.order.updateMany({
          where: {
            id: { in: stops.map((s) => s.orderId) },
            deliveryStatus: 'assigned',
          },
          data: { deliveryStatus: 'out_for_delivery' },
        });
        return true;
      });
      if (started) {
        const orders = await this.prisma.order.findMany({
          where: { deliveryStops: { some: { runId, outcome: null } } },
          select: {
            id: true,
            number: true,
            contactPhone: true,
            deliveryCode: true,
          },
        });
        for (const o of orders) {
          await this.notifications.notifyOrder(o.id, {
            kind: 'out_for_delivery',
            code: o.deliveryCode,
          });
          await this.text(
            o.contactPhone,
            `Smart Market: your order ${formatOrderNumber(o.number)} is on its way today. Give the driver this code at the door: ${o.deliveryCode ?? ''}.`,
          );
        }
        await this.notifyNext(runId);
      }
    }
    return this.runDto(runId);
  }

  /** GPS points, in batches (DLV-011). Points from outside the trip are dropped. */
  async addLocations(
    driverId: string,
    dto: LocationBatchDto,
  ): Promise<LocationResultDto> {
    const run = await this.ownRun(driverId, dto.runId);
    if (run.status === 'planned')
      throw new ConflictException('Start the trip first.');
    // After the trip ends, queued points are dropped quietly so the queue empties.
    if (run.status === 'finished' || !run.startedAt) {
      return { accepted: 0, dropped: dto.points.length };
    }
    const from = run.startedAt.getTime() - 60_000;
    const to = this.now().getTime() + 60_000;
    const rows = dto.points
      .map((p) => ({ ...p, at: new Date(p.recordedAt) }))
      .filter((p) => p.at.getTime() >= from && p.at.getTime() <= to)
      .map((p) => ({
        runId: run.id,
        lat: p.lat,
        lng: p.lng,
        accuracyM: p.accuracyM ?? null,
        recordedAt: p.at,
      }));
    if (rows.length)
      await this.prisma.driverLocation.createMany({ data: rows });
    return { accepted: rows.length, dropped: dto.points.length - rows.length };
  }

  async arrive(driverId: string, stopId: string): Promise<RunDto> {
    const stop = await this.ownStop(driverId, stopId);
    if (stop.outcome === null) {
      this.requireOnTrip(stop.run.status);
      await this.prisma.deliveryStop.updateMany({
        where: { id: stopId, arrivedAt: null, outcome: null },
        data: { arrivedAt: this.now() },
      });
    }
    return this.runDto(stop.runId);
  }

  /** DLV-007: delivered, with the customer's code as proof. Safe to repeat. */
  async deliver(
    driverId: string,
    stopId: string,
    code: string,
  ): Promise<RunDto> {
    const stop = await this.ownStop(driverId, stopId);
    if (stop.outcome === 'delivered') return this.runDto(stop.runId);
    if (stop.outcome === 'failed')
      throw new ConflictException('This stop was marked as failed.');
    this.requireOnTrip(stop.run.status);
    if (!stop.order.deliveryCode || code !== stop.order.deliveryCode) {
      throw new BadRequestException(
        "That code doesn't match. Ask the customer to check the SMS from Smart Market.",
      );
    }
    let delivered = false;
    await this.prisma.$transaction(async (tx) => {
      const now = this.now();
      const res = await tx.deliveryStop.updateMany({
        where: { id: stopId, outcome: null },
        data: {
          outcome: 'delivered',
          completedAt: now,
          codeChecked: true,
          arrivedAt: stop.arrivedAt ?? now,
        },
      });
      if (res.count === 0) return;
      await tx.order.update({
        where: { id: stop.orderId },
        data: { deliveryStatus: 'delivered', status: 'completed' },
      });
      delivered = true;
    });
    if (delivered) {
      await this.notifications.notifyOrder(stop.orderId, { kind: 'delivered' });
    }
    await this.notifyNext(stop.runId);
    return this.runDto(stop.runId);
  }

  /** DLV-008: couldn't deliver. The order can go on a later trip. Safe to repeat. */
  async fail(
    driverId: string,
    stopId: string,
    dto: FailStopDto,
  ): Promise<RunDto> {
    const stop = await this.ownStop(driverId, stopId);
    if (stop.outcome === 'failed') return this.runDto(stop.runId);
    if (stop.outcome === 'delivered') {
      throw new ConflictException('This stop was marked as delivered.');
    }
    this.requireOnTrip(stop.run.status);
    const failed = await this.prisma.$transaction(async (tx) => {
      const res = await tx.deliveryStop.updateMany({
        where: { id: stopId, outcome: null },
        data: {
          outcome: 'failed',
          completedAt: this.now(),
          failReason: dto.reason,
          note: dto.note?.trim() || null,
        },
      });
      if (res.count === 0) return false;
      await tx.order.update({
        where: { id: stop.orderId },
        data: { deliveryStatus: 'failed_attempt' },
      });
      return true;
    });
    if (failed) {
      await this.notifications.notifyOrder(stop.orderId, {
        kind: 'failed_attempt',
      });
      await this.text(
        stop.order.contactPhone,
        `Smart Market: we couldn't deliver order ${formatOrderNumber(stop.order.number)} today. We'll contact you to arrange another delivery.`,
      );
      await this.notifyNext(stop.runId);
    }
    return this.runDto(stop.runId);
  }

  /** Ends the trip and location sharing. Undelivered orders go back to the depot. */
  async finishRun(driverId: string, runId: string): Promise<RunDto> {
    const run = await this.ownRun(driverId, runId);
    if (run.status === 'planned')
      throw new ConflictException("This trip hasn't started.");
    if (run.status === 'on_trip') {
      await this.prisma.$transaction(async (tx) => {
        const open = await tx.deliveryStop.count({
          where: { runId, outcome: null },
        });
        if (open > 0) {
          throw new ConflictException(
            'Mark every stop as delivered or failed first.',
          );
        }
        const res = await tx.deliveryRun.updateMany({
          where: { id: runId, status: 'on_trip' },
          data: { status: 'finished', finishedAt: this.now() },
        });
        if (res.count === 0) return;
        const failed = await tx.deliveryStop.findMany({
          where: { runId, outcome: 'failed' },
          select: { orderId: true },
        });
        await tx.order.updateMany({
          where: {
            id: { in: failed.map((s) => s.orderId) },
            deliveryStatus: 'failed_attempt',
          },
          data: { deliveryStatus: 'returned' },
        });
      });
    }
    return this.runDto(runId);
  }

  /* ── Customer tracking (DL-010, DL-011, DL-012, DL-016, DL-018) ─────── */

  async tracking(userId: string, orderId: string): Promise<TrackingDto> {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        payments: {
          where: { status: 'paid' },
          select: { paidAt: true },
          orderBy: { paidAt: 'asc' },
          take: 1,
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found.');
    const stop = await this.prisma.deliveryStop.findFirst({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
      include: {
        run: {
          include: {
            driver: { select: { id: true, name: true, phone: true } },
            stops: { select: { id: true, position: true, outcome: true } },
          },
        },
      },
    });

    const ds = order.deliveryStatus;
    const openStop =
      stop !== null && stop.outcome === null && WITH_DRIVER.includes(ds)
        ? stop
        : null;
    const onTheWay =
      openStop !== null &&
      ds === 'out_for_delivery' &&
      openStop.run.status === 'on_trip';
    const paid = ['paid', 'refunded', 'partially_refunded'].includes(
      order.paymentStatus,
    );

    const timeline: TimelineStepDto[] = [
      { key: 'received', done: true, at: order.createdAt },
      { key: 'paid', done: paid, at: order.payments[0]?.paidAt ?? null },
      {
        key: 'preparing',
        done:
          ['procuring', 'packed', 'completed'].includes(order.status) ||
          HANDED_OVER.includes(ds),
        at: null,
      },
      {
        key: 'ready',
        done: HANDED_OVER.includes(ds),
        at: stop?.createdAt ?? null,
      },
      {
        key: 'out_for_delivery',
        done: ['out_for_delivery', 'delivered', 'failed_attempt'].includes(ds),
        at: stop?.run.startedAt ?? null,
      },
      {
        key: 'delivered',
        done: ds === 'delivered',
        at: ds === 'delivered' ? (stop?.completedAt ?? null) : null,
      },
    ];

    let trip: TrackingDto['trip'] = null;
    if (openStop) {
      const started = openStop.run.status === 'on_trip';
      trip = tripView({
        started,
        stopsBefore: stopsBefore(openStop.run.stops, openStop.id),
        lastPing: started ? await this.lastLocation(openStop.runId) : null,
        now: this.now(),
      });
    }

    return {
      orderId: order.id,
      status: order.status,
      paymentStatus: order.paymentStatus,
      deliveryStatus: ds,
      deliveryDate: order.deliveryDate
        ? toDateString(order.deliveryDate)
        : null,
      deliveryCode: openStop ? order.deliveryCode : null,
      timeline,
      driver: onTheWay
        ? {
            id: openStop.run.driver.id,
            name: firstName(openStop.run.driver.name),
            phone: openStop.run.driver.phone,
          }
        : null,
      trip,
      failReason:
        (ds === 'failed_attempt' || ds === 'returned') &&
        stop?.outcome === 'failed'
          ? stop.failReason
          : null,
    };
  }

  /* ── Helpers ────────────────────────────────────────────────────────── */

  private parseDay(text: string): Date {
    const d = parseDate(text);
    if (!d)
      throw new BadRequestException('date must be a real day like 2026-12-25.');
    return d;
  }

  private requireOnTrip(status: string): void {
    if (status === 'planned')
      throw new ConflictException('Start the trip first.');
    if (status === 'finished')
      throw new ConflictException('This trip has finished.');
  }

  private async ownRun(driverId: string, runId: string) {
    const run = await this.prisma.deliveryRun.findFirst({
      where: { id: runId, driverId },
    });
    if (!run) throw new NotFoundException('Trip not found.');
    return run;
  }

  private async ownStop(driverId: string, stopId: string) {
    const stop = await this.prisma.deliveryStop.findFirst({
      where: { id: stopId, run: { driverId } },
      include: { run: true, order: true },
    });
    if (!stop) throw new NotFoundException('Stop not found.');
    return stop;
  }

  private async lockPlannedRun(tx: Prisma.TransactionClient, runId: string) {
    const rows = await tx.$queryRaw<{ status: string }[]>`
      SELECT status::text AS status FROM delivery_runs WHERE id = ${runId}::uuid FOR UPDATE`;
    if (rows.length === 0) throw new NotFoundException('Trip not found.');
    if (rows[0].status !== 'planned') {
      throw new ConflictException(
        'This trip has started; its stops can no longer change.',
      );
    }
    return tx.deliveryRun.findUniqueOrThrow({ where: { id: runId } });
  }

  /** Puts orders on a run in the given order. Each must be ready to dispatch. */
  private async putStops(
    tx: Prisma.TransactionClient,
    runId: string,
    date: Date,
    orderIds: string[],
  ) {
    const orders = await tx.order.findMany({
      where: { id: { in: orderIds }, ...READY },
      select: { id: true, deliveryCode: true },
    });
    if (orders.length !== orderIds.length) {
      throw new ConflictException(
        'Some orders can no longer be dispatched (unpaid, cancelled, delivered or on another trip). Refresh and try again.',
      );
    }
    await tx.deliveryStop.createMany({
      data: orderIds.map((orderId, i) => ({ runId, orderId, position: i + 1 })),
    });
    for (const o of orders) {
      await tx.order.update({
        where: { id: o.id },
        data: {
          deliveryStatus: 'assigned',
          deliveryDate: date,
          deliveryCode: o.deliveryCode ?? newDeliveryCode(),
        },
      });
    }
  }

  /** Orders taken off a planned trip wait for another one. */
  private async release(tx: Prisma.TransactionClient, orderIds: string[]) {
    if (orderIds.length === 0) return;
    await tx.order.updateMany({
      where: { id: { in: orderIds }, deliveryStatus: 'assigned' },
      data: { deliveryStatus: 'scheduled' },
    });
  }

  /** DL-017: tells the next customer the driver is heading to them, once. */
  private async notifyNext(runId: string): Promise<void> {
    const run = await this.prisma.deliveryRun.findUnique({
      where: { id: runId },
      include: {
        driver: { select: { name: true } },
        stops: {
          include: {
            order: {
              select: {
                id: true,
                number: true,
                contactPhone: true,
                deliveryCode: true,
              },
            },
          },
        },
      },
    });
    if (!run || run.status !== 'on_trip') return;
    const next = nextOpenStop(run.stops);
    if (!next || next.notifiedAt) return;
    const res = await this.prisma.deliveryStop.updateMany({
      where: { id: next.id, notifiedAt: null },
      data: { notifiedAt: this.now() },
    });
    if (res.count === 0) return;
    const who = firstName(run.driver.name) ?? 'Your driver';
    await this.notifications.notifyOrder(next.order.id, {
      kind: 'next_stop',
      driver: firstName(run.driver.name) ?? null,
      code: next.order.deliveryCode,
    });
    await this.text(
      next.order.contactPhone,
      `Smart Market: ${who} is heading to you now with order ${formatOrderNumber(next.order.number)}. Have your delivery code ready.`,
    );
  }

  private async text(phone: string, message: string): Promise<void> {
    try {
      await this.sms.send(phone, message);
    } catch (e) {
      this.logger.warn(`SMS to ${maskPhone(phone)} failed: ${String(e)}`);
    }
  }

  private lastLocation(runId: string): Promise<LocationDto | null> {
    return this.prisma.driverLocation.findFirst({
      where: { runId },
      orderBy: { recordedAt: 'desc' },
      select: { lat: true, lng: true, recordedAt: true },
    });
  }

  private async runDto(runId: string): Promise<RunDto> {
    const run = await this.prisma.deliveryRun.findUniqueOrThrow({
      where: { id: runId },
      include: RUN_INCLUDE,
    });
    return (await this.withLocations([run]))[0];
  }

  private async withLocations(runs: RunWithDetails[]): Promise<RunDto[]> {
    const out: RunDto[] = [];
    for (const r of runs) {
      out.push(
        toRunDto(
          r,
          r.status === 'planned' ? null : await this.lastLocation(r.id),
        ),
      );
    }
    return out;
  }
}

function firstName(name: string | null): string | null {
  return name?.trim().split(/\s+/)[0] || null;
}

function toStopOrder(o: OrderForStop): StopOrderDto {
  return {
    id: o.id,
    number: formatOrderNumber(o.number),
    status: o.status,
    paymentStatus: o.paymentStatus,
    deliveryStatus: o.deliveryStatus,
    zoneName: o.zoneName,
    address: o.address,
    note: o.note,
    customerName: o.user.name,
    contactPhone: o.contactPhone,
    itemCount: o.lines.reduce((n, l) => n + l.quantity, 0),
    totalRwf: o.totalRwf,
    deliveryDate: o.deliveryDate ? toDateString(o.deliveryDate) : null,
  };
}

function toRunDto(r: RunWithDetails, lastLocation: LocationDto | null): RunDto {
  return {
    id: r.id,
    date: toDateString(r.date),
    status: r.status,
    startedAt: r.startedAt,
    finishedAt: r.finishedAt,
    driver: r.driver,
    stops: r.stops.map((s) => ({
      id: s.id,
      position: s.position,
      arrivedAt: s.arrivedAt,
      completedAt: s.completedAt,
      outcome: s.outcome,
      failReason: s.failReason,
      note: s.note,
      codeChecked: s.codeChecked,
      order: toStopOrder(s.order),
    })),
    lastLocation,
  };
}
