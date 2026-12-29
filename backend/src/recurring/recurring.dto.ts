import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { PageQueryDto } from '../common/pagination.js';
import type { Prisma } from '../generated/prisma/client.js';
import {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  RecurringDeliveryStatus,
  RecurringFrequency,
  RecurringStatus,
} from '../generated/prisma/enums.js';
import { formatOrderNumber } from '../orders/orders.dto.js';
import { toDateString } from './schedule.js';
import { type Language, pick } from '../common/language.js';

export const MAX_ITEMS = 40;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// --- Requests ------------------------------------------------------------

export class RecurringItemDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID() productId!: string;
  @ApiProperty({ minimum: 1, maximum: 99 })
  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;
}

export class CreateRecurringBasketDto {
  @ApiProperty({ example: 'Family weekly' })
  @IsString()
  @Length(2, 60)
  name!: string;

  @ApiProperty({ enum: RecurringFrequency, enumName: 'RecurringFrequency' })
  @IsEnum(RecurringFrequency)
  frequency!: RecurringFrequency;

  @ApiProperty({
    description:
      'ISO weekday 1 (Monday) ... 7 (Sunday). Must be one of the zone’s delivery days.',
    example: 5,
  })
  @IsInt()
  @Min(1)
  @Max(7)
  deliveryDay!: number;

  @ApiProperty({ format: 'uuid' }) @IsUUID() zoneId!: string;

  @ApiProperty({ example: 'KG 11 Ave, house 24, Kimihurura' })
  @IsString()
  @Length(5, 300)
  address!: string;

  @ApiPropertyOptional({
    description: 'Phone for the driver. Defaults to the account phone.',
  })
  @IsOptional()
  @IsString()
  @Length(9, 20)
  contactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(0, 500)
  note?: string;

  @ApiProperty({ type: [RecurringItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => RecurringItemDto)
  items!: RecurringItemDto[];
}

export class UpdateRecurringBasketDto extends PartialType(
  CreateRecurringBasketDto,
) {}

export class PauseRecurringBasketDto {
  @ApiProperty({
    example: '2027-01-15',
    description: 'No delivery is planned before this date (Kigali).',
  })
  @Matches(DATE, { message: 'until must be a date like 2027-01-15' })
  until!: string;
}

export class CancelRecurringBasketDto {
  @ApiPropertyOptional({ example: 'Moving house' })
  @IsOptional()
  @IsString()
  @Length(0, 300)
  reason?: string;
}

export class DeliveryItemsDto {
  @ApiProperty({ type: [RecurringItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => RecurringItemDto)
  items!: RecurringItemDto[];
}

export class AdminRecurringQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ enum: RecurringStatus, enumName: 'RecurringStatus' })
  @IsOptional()
  @IsEnum(RecurringStatus)
  status?: RecurringStatus;
}

// --- Responses -----------------------------------------------------------

export class RecurringLineDto {
  @ApiProperty() productId!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() name!: string;
  @ApiProperty() unit!: string;
  @ApiProperty({
    description: 'Today’s price. Fixed when the order is created.',
  })
  priceRwf!: number;
  @ApiProperty({ type: String, nullable: true }) imageUrl!: string | null;
  @ApiProperty({ description: 'False when it can’t be bought today.' })
  available!: boolean;
  @ApiProperty() quantity!: number;
  @ApiProperty() lineTotalRwf!: number;
}

export class RecurringEstimateDto {
  @ApiProperty({ description: 'Available items only, at today’s prices.' })
  subtotalRwf!: number;
  @ApiProperty() deliveryFeeRwf!: number;
  @ApiProperty() totalRwf!: number;
}

export class RecurringOrderSummaryDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'ORX-000123' }) number!: string;
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;
  @ApiProperty({ enum: PaymentStatus, enumName: 'PaymentStatus' })
  paymentStatus!: PaymentStatus;
  @ApiProperty({ enum: DeliveryStatus, enumName: 'DeliveryStatus' })
  deliveryStatus!: DeliveryStatus;
  @ApiProperty() totalRwf!: number;
}

export class RecurringDeliveryDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: '2026-12-25' }) deliveryDate!: string;
  @ApiProperty({ description: 'Edit deadline.' }) cutoffAt!: Date;
  @ApiProperty({ description: 'Upcoming and before its deadline.' })
  editable!: boolean;
  @ApiProperty({
    enum: RecurringDeliveryStatus,
    enumName: 'RecurringDeliveryStatus',
  })
  status!: RecurringDeliveryStatus;
  @ApiProperty({ description: 'Items changed for this delivery only.' })
  customised!: boolean;
  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'Why it was skipped or missed: customer, paused, cancelled, zone_unavailable, nothing_available.',
  })
  reason!: string | null;
  @ApiProperty({
    type: [String],
    description: 'Items left out of the order because they were unavailable.',
  })
  leftOut!: string[];
  @ApiProperty({ type: [RecurringLineDto] }) items!: RecurringLineDto[];
  @ApiProperty({ type: RecurringEstimateDto }) estimate!: RecurringEstimateDto;
  @ApiProperty({ type: RecurringOrderSummaryDto, nullable: true })
  order!: RecurringOrderSummaryDto | null;
}

export class RecurringZoneDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() feeRwf!: number;
  @ApiProperty({ type: [Number] }) deliveryDays!: number[];
}

export class RecurringBasketDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: RecurringFrequency, enumName: 'RecurringFrequency' })
  frequency!: RecurringFrequency;
  @ApiProperty() deliveryDay!: number;
  @ApiProperty({ type: RecurringZoneDto }) zone!: RecurringZoneDto;
  @ApiProperty() address!: string;
  @ApiProperty() contactPhone!: string;
  @ApiProperty({ type: String, nullable: true }) note!: string | null;
  @ApiProperty({ enum: RecurringStatus, enumName: 'RecurringStatus' })
  status!: RecurringStatus;
  @ApiProperty({ type: String, nullable: true, example: '2027-01-15' })
  pausedUntil!: string | null;
  @ApiProperty({ type: Date, nullable: true }) cancelledAt!: Date | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty({ type: [RecurringLineDto] }) items!: RecurringLineDto[];
  @ApiProperty({ type: RecurringDeliveryDto, nullable: true })
  next!: RecurringDeliveryDto | null;
  @ApiProperty({
    type: [RecurringDeliveryDto],
    description: 'Most recent past deliveries, newest first.',
  })
  past!: RecurringDeliveryDto[];
}

export class RecurringCustomerDto {
  @ApiProperty() id!: string;
  @ApiProperty({ type: String, nullable: true }) name!: string | null;
  @ApiProperty() phone!: string;
}

export class AdminRecurringBasketDto extends RecurringBasketDto {
  @ApiProperty({ type: RecurringCustomerDto }) customer!: RecurringCustomerDto;
}

export class RecurringRunResultDto {
  @ApiProperty() ordered!: number;
  @ApiProperty() skipped!: number;
  @ApiProperty() missed!: number;
  @ApiProperty() reminded!: number;
  @ApiProperty() resumed!: number;
}

// --- Mapping -------------------------------------------------------------

const PRODUCT = {
  id: true,
  slug: true,
  name: true,
  nameRw: true,
  unit: true,
  unitRw: true,
  priceRwf: true,
  imageUrl: true,
  active: true,
  inStock: true,
  supplierId: true,
  category: { select: { active: true } },
} as const;

const ITEMS = { include: { product: { select: PRODUCT } } } as const;

export const DELIVERY_INCLUDE = {
  items: ITEMS,
  order: {
    select: {
      id: true,
      number: true,
      status: true,
      paymentStatus: true,
      deliveryStatus: true,
      totalRwf: true,
    },
  },
} as const;

/** The upcoming delivery plus the last five. */
export const BASKET_INCLUDE = {
  zone: true,
  items: ITEMS,
  deliveries: {
    include: DELIVERY_INCLUDE,
    orderBy: [{ deliveryDate: 'desc' }, { createdAt: 'desc' }],
    take: 6,
  },
} as const satisfies Prisma.RecurringBasketInclude;

export type BasketWithDetails = Prisma.RecurringBasketGetPayload<{
  include: typeof BASKET_INCLUDE;
}>;
export type DeliveryWithDetails = Prisma.RecurringDeliveryGetPayload<{
  include: typeof DELIVERY_INCLUDE;
}>;
type ItemWithProduct = DeliveryWithDetails['items'][number];
export type LineProduct = ItemWithProduct['product'];

export function isAvailable(p: LineProduct): boolean {
  return p.active && p.inStock && p.category.active;
}

function toLines(
  items: { product: LineProduct; quantity: number }[],
  language: Language,
): RecurringLineDto[] {
  return items
    .map(({ product: p, quantity }) => ({
      productId: p.id,
      slug: p.slug,
      name: pick(language, p.name, p.nameRw),
      unit: pick(language, p.unit, p.unitRw),
      priceRwf: p.priceRwf,
      imageUrl: p.imageUrl,
      available: isAvailable(p),
      quantity,
      lineTotalRwf: p.priceRwf * quantity,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function toDeliveryDto(
  d: DeliveryWithDetails,
  feeRwf: number,
  now: Date,
  language: Language = 'en',
): RecurringDeliveryDto {
  const items = toLines(d.items, language);
  const subtotalRwf = items
    .filter((l) => l.available)
    .reduce((sum, l) => sum + l.lineTotalRwf, 0);
  return {
    id: d.id,
    deliveryDate: toDateString(d.deliveryDate),
    cutoffAt: d.cutoffAt,
    editable: d.status === 'upcoming' && d.cutoffAt > now,
    status: d.status,
    customised: d.customised,
    reason: d.reason,
    leftOut: d.leftOut,
    items,
    estimate: {
      subtotalRwf,
      deliveryFeeRwf: feeRwf,
      totalRwf: subtotalRwf + feeRwf,
    },
    order: d.order
      ? { ...d.order, number: formatOrderNumber(d.order.number) }
      : null,
  };
}

export function toBasketDto(
  b: BasketWithDetails,
  now: Date,
  language: Language = 'en',
): RecurringBasketDto {
  const next = b.deliveries.find((d) => d.status === 'upcoming');
  return {
    id: b.id,
    name: b.name,
    frequency: b.frequency,
    deliveryDay: b.deliveryDay,
    zone: {
      id: b.zone.id,
      name: b.zone.name,
      feeRwf: b.zone.feeRwf,
      deliveryDays: [...b.zone.deliveryDays].sort((x, y) => x - y),
    },
    address: b.address,
    contactPhone: b.contactPhone,
    note: b.note,
    status: b.status,
    pausedUntil: b.pausedUntil ? toDateString(b.pausedUntil) : null,
    cancelledAt: b.cancelledAt,
    createdAt: b.createdAt,
    items: toLines(b.items, language),
    next: next ? toDeliveryDto(next, b.zone.feeRwf, now, language) : null,
    past: b.deliveries
      .filter((d) => d !== next)
      .slice(0, 5)
      .map((d) => toDeliveryDto(d, b.zone.feeRwf, now, language)),
  };
}
