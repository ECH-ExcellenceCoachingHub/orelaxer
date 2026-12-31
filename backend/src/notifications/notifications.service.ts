import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { pick } from '../common/language.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AnnounceDto,
  AnnouncementDto,
  AnnouncementStatusDto,
  InboxItemDto,
  RegisterDeviceDto,
} from './notifications.dto.js';
import { PUSH_SENDER, productsTopic, type PushSender } from './push-sender.js';
import {
  isQuietHours,
  orderPush,
  repeatWarning,
  suggestedAnnouncement,
  type OrderEvent,
} from './rules.js';

const INBOX_SIZE = 50;

/**
 * Push notifications: new-product announcements (sent by an admin, to every
 * phone that turned them on) and order updates (to the customer's phones).
 * Each one is also kept, so the app can list it in its inbox.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('Notifications');
  /** Replaced in tests to check quiet hours. */
  now: () => Date = () => new Date();

  constructor(
    private readonly prisma: PrismaService,
    @Inject(PUSH_SENDER) private readonly push: PushSender,
  ) {}

  /** Saves or updates a phone. Signed out (userId null) unlinks it from any account. */
  async registerDevice(
    dto: RegisterDeviceDto,
    userId: string | null,
  ): Promise<void> {
    const data = {
      userId,
      platform: dto.platform,
      language: dto.language,
      orderUpdates: dto.orderUpdates ?? true,
    };
    await this.prisma.deviceToken.upsert({
      where: { token: dto.token },
      create: { token: dto.token, ...data },
      update: data,
    });
  }

  /** Announcements for everyone, plus this customer's own order updates. */
  async inbox(
    userId: string | null,
    language: 'en' | 'rw',
  ): Promise<InboxItemDto[]> {
    const rows = await this.prisma.notification.findMany({
      where: userId ? { OR: [{ userId: null }, { userId }] } : { userId: null },
      orderBy: { createdAt: 'desc' },
      take: INBOX_SIZE,
      include: {
        product: {
          select: {
            slug: true,
            active: true,
            category: { select: { active: true } },
          },
        },
      },
    });
    return rows.map((n) => ({
      id: n.id,
      kind: n.kind,
      title: pick(language, n.title, n.titleRw),
      body: pick(language, n.body, n.bodyRw),
      imageUrl: n.imageUrl,
      productSlug:
        n.product?.active && n.product.category.active ? n.product.slug : null,
      orderId: n.orderId,
      createdAt: n.createdAt,
    }));
  }

  // --- Announcements (admin) ---------------------------------------------

  async announcementStatus(productId: string): Promise<AnnouncementStatusDto> {
    const p = await this.announceable(productId);
    const [last, lastThis] = await this.lastAnnouncements(productId);
    const now = this.now();
    const suggestion = suggestedAnnouncement({
      name: p.name,
      storeName: p.supplier.active ? p.supplier.name : null,
      lowestPriceRwf: Math.min(
        p.priceRwf,
        ...p.sizes.filter((s) => s.active).map((s) => s.priceRwf),
      ),
      hasSizes: p.sizes.some((s) => s.active),
    });
    return {
      suggestedTitle: suggestion.title,
      suggestedBody: suggestion.body,
      imageUrl: p.imageUrl,
      canAnnounce: p.blockedReason === null,
      blockedReason: p.blockedReason,
      quietHours: isQuietHours(now),
      warning: repeatWarning(now, last, lastThis),
      lastAnnouncementAt: last,
      productAnnouncedAt: lastThis,
    };
  }

  async announce(
    productId: string,
    adminId: string,
    dto: AnnounceDto,
  ): Promise<AnnouncementDto> {
    const p = await this.announceable(productId);
    if (p.blockedReason) throw new BadRequestException(p.blockedReason);
    const now = this.now();
    if (isQuietHours(now)) {
      throw new ConflictException(
        "It's between 21:00 and 08:00 in Kigali. Send it after 08:00 so it doesn't wake people.",
      );
    }
    const [last, lastThis] = await this.lastAnnouncements(productId);
    const warning = repeatWarning(now, last, lastThis);
    if (warning && !dto.confirmRepeat) {
      throw new ConflictException(
        warning === 'same_product'
          ? 'This product was announced before. Confirm to send it again.'
          : 'Another announcement went out in the last 24 hours. Confirm to send this one too.',
      );
    }
    const titleRw = dto.titleRw?.trim() || null;
    const bodyRw = dto.bodyRw?.trim() || null;
    const n = await this.prisma.notification.create({
      data: {
        kind: 'new_product',
        title: dto.title.trim(),
        body: dto.body.trim(),
        titleRw,
        bodyRw,
        imageUrl: p.imageUrl,
        productId,
        sentById: adminId,
      },
      include: {
        product: { select: { name: true } },
        sentBy: { select: { name: true } },
      },
    });
    const data = { type: 'product', slug: p.slug, notificationId: n.id };
    await Promise.all([
      this.push.toTopic(productsTopic('en'), {
        title: n.title,
        body: n.body,
        imageUrl: p.imageUrl,
        channel: 'new_products',
        data,
      }),
      this.push.toTopic(productsTopic('rw'), {
        title: titleRw ?? n.title,
        body: bodyRw ?? n.body,
        imageUrl: p.imageUrl,
        channel: 'new_products',
        data,
      }),
    ]);
    return toAnnouncementDto(n);
  }

  async announcements(): Promise<AnnouncementDto[]> {
    const rows = await this.prisma.notification.findMany({
      where: { kind: 'new_product' },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        product: { select: { name: true } },
        sentBy: { select: { name: true } },
      },
    });
    return rows.map(toAnnouncementDto);
  }

  // --- Order updates -------------------------------------------------------

  /** Tells the customer about their order. Never throws: the order change already happened. */
  async notifyOrder(orderId: string, event: OrderEvent): Promise<void> {
    try {
      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
        select: { userId: true, number: true },
      });
      if (!order) return;
      const { title, body } = orderPush(order.number, event);
      const n = await this.prisma.notification.create({
        data: { kind: 'order', userId: order.userId, orderId, title, body },
      });
      const devices = await this.prisma.deviceToken.findMany({
        where: { userId: order.userId, orderUpdates: true },
        select: { token: true },
      });
      const gone = await this.push.toTokens(
        devices.map((d) => d.token),
        {
          title,
          body,
          channel: 'orders',
          data: { type: 'order', orderId, notificationId: n.id },
        },
      );
      if (gone.length) {
        await this.prisma.deviceToken.deleteMany({
          where: { token: { in: gone } },
        });
      }
    } catch (e) {
      this.logger.warn(`Order push for ${orderId} failed: ${String(e)}`);
    }
  }

  // --- Helpers -------------------------------------------------------------

  private async announceable(productId: string) {
    const p = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        supplier: { select: { name: true, active: true } },
        category: { select: { active: true } },
        sizes: { select: { priceRwf: true, active: true, inStock: true } },
      },
    });
    if (!p) throw new NotFoundException('That product does not exist.');
    if (p.parentId) {
      throw new BadRequestException(
        'Announce the main product, not one of its sizes.',
      );
    }
    const inStock = p.inStock || p.sizes.some((s) => s.active && s.inStock);
    const blockedReason =
      !p.active || !p.category.active
        ? 'This product is hidden from customers. Show it first.'
        : !inStock
          ? 'This product is out of stock. Announce it when people can buy it.'
          : null;
    return { ...p, blockedReason };
  }

  private async lastAnnouncements(
    productId: string,
  ): Promise<[Date | null, Date | null]> {
    const [any, mine] = await Promise.all([
      this.prisma.notification.findFirst({
        where: { kind: 'new_product' },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      }),
      this.prisma.notification.findFirst({
        where: { kind: 'new_product', productId },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      }),
    ]);
    return [any?.createdAt ?? null, mine?.createdAt ?? null];
  }
}

function toAnnouncementDto(n: {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  productId: string | null;
  createdAt: Date;
  product: { name: string } | null;
  sentBy: { name: string | null } | null;
}): AnnouncementDto {
  return {
    id: n.id,
    title: n.title,
    body: n.body,
    imageUrl: n.imageUrl,
    productId: n.productId,
    productName: n.product?.name ?? null,
    sentBy: n.sentBy?.name ?? null,
    createdAt: n.createdAt,
  };
}
