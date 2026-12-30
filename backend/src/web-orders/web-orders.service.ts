import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { normalizeRwandaPhone } from '../common/phone.js';
import { pageArgs } from '../common/pagination.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateWebOrderDto,
  UpdateWebOrderDto,
  WebOrderQueryDto,
} from './web-orders.dto.js';

const LINES = { lines: { orderBy: { productName: 'asc' as const } } };

/**
 * Orders sent from the website by WhatsApp or email, without an account.
 * The browser sends product ids and quantities only: names, sizes, prices and
 * the delivery fee are read here, so the saved order is what the catalogue
 * says, not what the browser remembered.
 */
@Injectable()
export class WebOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateWebOrderDto) {
    const existing = await this.prisma.webOrder.findUnique({
      where: { clientRequestId: dto.clientRequestId },
      include: LINES,
    });
    if (existing) return existing;

    const phone = normalizeRwandaPhone(dto.phone);
    if (!phone) throw new BadRequestException('Enter a Rwandan mobile number.');

    const zones = await this.prisma.deliveryZone.findMany({
      where: { active: true },
      select: { id: true, name: true, feeRwf: true },
    });
    const zone = dto.zoneId ? zones.find((z) => z.id === dto.zoneId) : null;
    if (dto.zoneId && !zone)
      throw new BadRequestException('We do not deliver to that zone.');
    if (!zone && zones.length > 0)
      throw new BadRequestException('Choose your delivery zone.');

    // One line per product, even if the browser sent it twice.
    const quantities = new Map<string, number>();
    for (const i of dto.items)
      quantities.set(
        i.productId,
        Math.min(99, (quantities.get(i.productId) ?? 0) + i.quantity),
      );

    const products = await this.prisma.product.findMany({
      where: { id: { in: [...quantities.keys()] } },
      include: { category: { select: { active: true } } },
    });
    const byId = new Map(products.map((p) => [p.id, p]));
    const unavailable = [...quantities.keys()]
      .map((id) => byId.get(id))
      .filter((p) => !p || !p.active || !p.inStock || !p.category.active)
      .map((p) => p?.name ?? 'An item');
    if (unavailable.length) {
      throw new ConflictException({
        statusCode: 409,
        message: `Some items are no longer available: ${unavailable.join(', ')}. Remove them from your basket.`,
        unavailable,
      });
    }

    const lines = [...quantities].map(([id, quantity]) => {
      const p = byId.get(id)!;
      return {
        productId: p.id,
        productName: p.name,
        unit: p.unit,
        slug: p.slug,
        unitPriceRwf: p.priceRwf,
        quantity,
        lineTotalRwf: p.priceRwf * quantity,
      };
    });
    const subtotalRwf = lines.reduce((n, l) => n + l.lineTotalRwf, 0);
    const deliveryFeeRwf = zone?.feeRwf ?? 0;

    try {
      return await this.prisma.webOrder.create({
        data: {
          clientRequestId: dto.clientRequestId,
          channel: dto.channel,
          customerName: dto.customerName.trim(),
          phone,
          zoneId: zone?.id ?? null,
          zoneName: zone?.name ?? null,
          address: dto.address.trim(),
          note: dto.note?.trim() || null,
          subtotalRwf,
          deliveryFeeRwf,
          totalRwf: subtotalRwf + deliveryFeeRwf,
          lines: { create: lines },
        },
        include: LINES,
      });
    } catch (e) {
      // Two sends with the same id at the same moment: return the one that won.
      if (
        e !== null &&
        typeof e === 'object' &&
        'code' in e &&
        e.code === 'P2002'
      ) {
        return this.prisma.webOrder.findUniqueOrThrow({
          where: { clientRequestId: dto.clientRequestId },
          include: LINES,
        });
      }
      throw e;
    }
  }

  async list(q: WebOrderQueryDto) {
    const where = q.status ? { status: q.status } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.webOrder.findMany({
        where,
        include: LINES,
        orderBy: { createdAt: 'desc' },
        ...pageArgs(q),
      }),
      this.prisma.webOrder.count({ where }),
    ]);
    return { items, total, page: q.page, pageSize: q.pageSize };
  }

  async get(id: string) {
    const order = await this.prisma.webOrder.findUnique({
      where: { id },
      include: LINES,
    });
    if (!order)
      throw new NotFoundException('That website order does not exist.');
    return order;
  }

  async update(id: string, dto: UpdateWebOrderDto) {
    await this.get(id);
    return this.prisma.webOrder.update({
      where: { id },
      data: {
        ...(dto.status ? { status: dto.status } : {}),
        ...(dto.staffNote !== undefined
          ? { staffNote: dto.staffNote?.trim() || null }
          : {}),
      },
      include: LINES,
    });
  }
}
