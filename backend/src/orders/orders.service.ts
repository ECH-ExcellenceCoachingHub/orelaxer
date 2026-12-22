import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { normalizeRwandaPhone } from '../common/phone.js';
import { isUniqueViolation } from '../common/prisma-errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ORDER_INCLUDE,
  type CheckoutDto,
  type OrderWithDetails,
} from './orders.dto.js';

/** Payment states in which an order can still be paid or cancelled. */
export const OPEN_PAYMENT_STATES = ['unpaid', 'failed', 'expired'] as const;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Turns the basket into an order. Prices and the delivery fee are read from
   * the database at this moment, never from the client. With an
   * Idempotency-Key, repeating the same request returns the same order.
   */
  async checkout(
    userId: string,
    dto: CheckoutDto,
    idempotencyKey?: string,
  ): Promise<OrderWithDetails> {
    if (idempotencyKey) {
      const existing = await this.findByKey(userId, idempotencyKey);
      if (existing) return existing;
    }

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { phone: true },
    });
    const contactPhone = dto.contactPhone
      ? normalizeRwandaPhone(dto.contactPhone)
      : user.phone;
    if (!contactPhone) {
      throw new BadRequestException(
        'Enter a Rwandan mobile number for the driver.',
      );
    }

    const zone = await this.prisma.deliveryZone.findFirst({
      where: { id: dto.zoneId, active: true },
    });
    if (!zone) throw new BadRequestException('We do not deliver to that zone.');

    try {
      return await this.prisma.$transaction(async (tx) => {
        const items = await tx.basketItem.findMany({
          where: { userId },
          include: {
            product: { include: { category: { select: { active: true } } } },
          },
        });
        if (items.length === 0)
          throw new BadRequestException('Your basket is empty.');

        const unavailable = items
          .filter(
            ({ product: p }) => !p.active || !p.inStock || !p.category.active,
          )
          .map(({ product: p }) => p.name);
        if (unavailable.length) {
          throw new ConflictException({
            statusCode: 409,
            message: `Some items are no longer available: ${unavailable.join(', ')}. Update your basket.`,
            unavailable,
          });
        }

        const lines = items.map(({ product: p, quantity }) => ({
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
            userId,
            subtotalRwf,
            deliveryFeeRwf: zone.feeRwf,
            totalRwf: subtotalRwf + zone.feeRwf,
            zoneId: zone.id,
            zoneName: zone.name,
            address: dto.address.trim(),
            contactPhone,
            note: dto.note?.trim() || null,
            clientRequestId: idempotencyKey,
            lines: { create: lines },
          },
          include: ORDER_INCLUDE,
        });
        await tx.basketItem.deleteMany({ where: { userId } });
        return order;
      });
    } catch (e) {
      // Two identical requests at once: the second loses the race and returns
      // the order the first one created.
      if (idempotencyKey && isUniqueViolation(e)) {
        const existing = await this.findByKey(userId, idempotencyKey);
        if (existing) return existing;
      }
      throw e;
    }
  }

  list(userId: string): Promise<OrderWithDetails[]> {
    return this.prisma.order.findMany({
      where: { userId },
      include: ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async get(userId: string, orderId: string): Promise<OrderWithDetails> {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: ORDER_INCLUDE,
    });
    if (!order) throw new NotFoundException('Order not found.');
    return order;
  }

  /** A customer can cancel an order that hasn't been paid or started. */
  async cancel(userId: string, orderId: string): Promise<OrderWithDetails> {
    const result = await this.prisma.order.updateMany({
      where: {
        id: orderId,
        userId,
        status: 'placed',
        paymentStatus: { in: [...OPEN_PAYMENT_STATES] },
      },
      data: {
        status: 'cancelled',
        deliveryStatus: 'cancelled',
        cancelledAt: new Date(),
      },
    });
    if (result.count === 0) {
      await this.get(userId, orderId); // 404 if it isn't theirs
      throw new ConflictException(
        'This order can no longer be cancelled here. Contact us for help.',
      );
    }
    return this.get(userId, orderId);
  }

  private findByKey(userId: string, key: string) {
    return this.prisma.order.findUnique({
      where: { userId_clientRequestId: { userId, clientRequestId: key } },
      include: ORDER_INCLUDE,
    });
  }
}
