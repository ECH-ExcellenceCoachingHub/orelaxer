import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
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
import type { WebOrder, WebOrderLine } from '../generated/prisma/client.js';
import { OrderStatus, WebOrderChannel } from '../generated/prisma/enums.js';

export function formatWebOrderNumber(n: number): string {
  return `WEB-${String(n).padStart(6, '0')}`;
}

export class WebOrderItemDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  productId!: string;

  @ApiProperty({ minimum: 1, maximum: 99 })
  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;
}

/** Sent by the website when a shopper sends their basket. No account needed. */
export class CreateWebOrderDto {
  @ApiProperty({
    description:
      'Random id made by the browser for this send; sending again returns the same order.',
  })
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{8,64}$/)
  clientRequestId!: string;

  @ApiProperty({ enum: WebOrderChannel, enumName: 'WebOrderChannel' })
  @IsEnum(WebOrderChannel)
  channel!: WebOrderChannel;

  @ApiProperty({ type: [WebOrderItemDto] })
  @ValidateNested({ each: true })
  @Type(() => WebOrderItemDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  items!: WebOrderItemDto[];

  @ApiProperty({ example: 'Aline Uwase' })
  @IsString()
  @Length(2, 80)
  customerName!: string;

  @ApiProperty({ example: '0788123456' })
  @IsString()
  @Length(9, 20)
  phone!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'From GET /v1/delivery-zones. Required once zones exist.',
  })
  @IsOptional()
  @IsUUID()
  zoneId?: string;

  @ApiProperty({ example: 'KG 11 Ave, house 24, Kimihurura' })
  @IsString()
  @Length(5, 300)
  address!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(0, 500)
  note?: string;
}

export class UpdateWebOrderDto {
  @ApiPropertyOptional({ enum: OrderStatus, enumName: 'OrderStatus' })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  staffNote?: string | null;
}

export class WebOrderQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ enum: OrderStatus, enumName: 'OrderStatus' })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}

export class WebOrderLineDto {
  @ApiProperty() productId!: string;
  @ApiProperty() productName!: string;
  @ApiProperty() unit!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() unitPriceRwf!: number;
  @ApiProperty() quantity!: number;
  @ApiProperty() lineTotalRwf!: number;
}

/** What the website gets back: enough to write the WhatsApp or email message. */
export class WebOrderReceiptDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'WEB-000123' }) number!: string;
  @ApiProperty({ type: [WebOrderLineDto] }) lines!: WebOrderLineDto[];
  @ApiProperty({ type: String, nullable: true }) zoneName!: string | null;
  @ApiProperty() subtotalRwf!: number;
  @ApiProperty() deliveryFeeRwf!: number;
  @ApiProperty() totalRwf!: number;
}

export class WebOrderDto extends WebOrderReceiptDto {
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;
  @ApiProperty({ enum: WebOrderChannel, enumName: 'WebOrderChannel' })
  channel!: WebOrderChannel;
  @ApiProperty() customerName!: string;
  @ApiProperty({ example: '+250788123456' }) phone!: string;
  @ApiProperty() address!: string;
  @ApiProperty({ type: String, nullable: true }) note!: string | null;
  @ApiProperty({ type: String, nullable: true }) staffNote!: string | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;
}

export class WebOrderPageDto {
  @ApiProperty({ type: [WebOrderDto] }) items!: WebOrderDto[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
}

type WithLines = WebOrder & { lines: WebOrderLine[] };

const toLine = (l: WebOrderLine): WebOrderLineDto => ({
  productId: l.productId,
  productName: l.productName,
  unit: l.unit,
  slug: l.slug,
  unitPriceRwf: l.unitPriceRwf,
  quantity: l.quantity,
  lineTotalRwf: l.lineTotalRwf,
});

export function toReceiptDto(o: WithLines): WebOrderReceiptDto {
  return {
    id: o.id,
    number: formatWebOrderNumber(o.number),
    lines: o.lines.map(toLine),
    zoneName: o.zoneName,
    subtotalRwf: o.subtotalRwf,
    deliveryFeeRwf: o.deliveryFeeRwf,
    totalRwf: o.totalRwf,
  };
}

export function toWebOrderDto(o: WithLines): WebOrderDto {
  return {
    ...toReceiptDto(o),
    status: o.status,
    channel: o.channel,
    customerName: o.customerName,
    phone: o.phone,
    address: o.address,
    note: o.note,
    staffNote: o.staffNote,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}
