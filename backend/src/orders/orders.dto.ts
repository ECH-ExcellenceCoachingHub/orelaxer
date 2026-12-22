import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID, Length } from 'class-validator';
import type { Order, OrderLine, Payment } from '../generated/prisma/client.js';
import {
  DeliveryStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../generated/prisma/enums.js';
import { toDateString } from '../recurring/schedule.js';

export function formatOrderNumber(n: number): string {
  return `ORX-${String(n).padStart(6, '0')}`;
}

export class CheckoutDto {
  @ApiProperty({ format: 'uuid', description: 'From GET /v1/delivery-zones.' })
  @IsUUID()
  zoneId!: string;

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

  @ApiPropertyOptional({ example: 'Gate code 1234' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  note?: string;
}

export class StartPaymentDto {
  @ApiProperty({ enum: PaymentMethod, enumName: 'PaymentMethod' })
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @ApiProperty({
    example: '0788123456',
    description: 'The mobile money number that will approve the payment.',
  })
  @IsString()
  @Length(9, 20)
  phone!: string;
}

export class OrderLineDto {
  @ApiProperty() productId!: string;
  @ApiProperty() productName!: string;
  @ApiProperty() unit!: string;
  @ApiProperty() unitPriceRwf!: number;
  @ApiProperty() quantity!: number;
  @ApiProperty() lineTotalRwf!: number;
}

export class PaymentDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: PaymentMethod, enumName: 'PaymentMethod' })
  method!: PaymentMethod;
  @ApiProperty() amountRwf!: number;
  @ApiProperty({ enum: PaymentStatus, enumName: 'PaymentStatus' })
  status!: PaymentStatus;
  @ApiProperty({ example: '+250788***456' }) payerPhone!: string;
  @ApiProperty({ type: String, nullable: true }) failureReason!: string | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty({ type: Date, nullable: true }) paidAt!: Date | null;
}

export class OrderDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'ORX-000123' }) number!: string;
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;
  @ApiProperty({ enum: PaymentStatus, enumName: 'PaymentStatus' })
  paymentStatus!: PaymentStatus;
  @ApiProperty({ enum: DeliveryStatus, enumName: 'DeliveryStatus' })
  deliveryStatus!: DeliveryStatus;
  @ApiProperty() subtotalRwf!: number;
  @ApiProperty() deliveryFeeRwf!: number;
  @ApiProperty() totalRwf!: number;
  @ApiProperty() zoneName!: string;
  @ApiProperty() address!: string;
  @ApiProperty() contactPhone!: string;
  @ApiProperty({ type: String, nullable: true }) note!: string | null;
  @ApiProperty({
    type: String,
    nullable: true,
    example: '2026-12-25',
    description: 'Planned delivery day (Kigali), set for repeating baskets.',
  })
  deliveryDate!: string | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty({ type: [OrderLineDto] }) lines!: OrderLineDto[];
  @ApiProperty({ type: [PaymentDto] }) payments!: PaymentDto[];
}

export type OrderWithDetails = Order & {
  lines: OrderLine[];
  payments: Payment[];
};

export const ORDER_INCLUDE = {
  lines: { orderBy: { productName: 'asc' } },
  payments: { orderBy: { createdAt: 'desc' } },
} as const;

export function toPaymentDto(p: Payment): PaymentDto {
  return {
    id: p.id,
    method: p.method,
    amountRwf: p.amountRwf,
    status: p.status,
    payerPhone: maskForDisplay(p.payerPhone),
    failureReason: p.failureReason,
    createdAt: p.createdAt,
    paidAt: p.paidAt,
  };
}

export function toOrderDto(o: OrderWithDetails): OrderDto {
  return {
    id: o.id,
    number: formatOrderNumber(o.number),
    status: o.status,
    paymentStatus: o.paymentStatus,
    deliveryStatus: o.deliveryStatus,
    subtotalRwf: o.subtotalRwf,
    deliveryFeeRwf: o.deliveryFeeRwf,
    totalRwf: o.totalRwf,
    zoneName: o.zoneName,
    address: o.address,
    contactPhone: o.contactPhone,
    note: o.note,
    deliveryDate: o.deliveryDate ? toDateString(o.deliveryDate) : null,
    createdAt: o.createdAt,
    lines: o.lines.map((l) => ({
      productId: l.productId,
      productName: l.productName,
      unit: l.unit,
      unitPriceRwf: l.unitPriceRwf,
      quantity: l.quantity,
      lineTotalRwf: l.lineTotalRwf,
    })),
    payments: o.payments.map(toPaymentDto),
  };
}

function maskForDisplay(e164: string): string {
  return e164.length > 7 ? `${e164.slice(0, 7)}***${e164.slice(-3)}` : e164;
}
