import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsIn,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  TripStatus,
} from '../generated/prisma/enums.js';
import { FAIL_REASONS, type FailReason } from './tracking.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const MAX_STOPS = 60;
export const MAX_POINTS = 120;

// --- Admin requests ------------------------------------------------------

export class AddDriverDto {
  @ApiProperty({ example: '0788123456' })
  @IsString()
  @Length(9, 20)
  phone!: string;

  @ApiProperty({ example: 'Jean Bosco' })
  @IsString()
  @Length(2, 80)
  name!: string;
}

export class BoardQueryDto {
  @ApiPropertyOptional({
    example: '2026-12-25',
    description: 'Kigali day. Defaults to today.',
  })
  @IsOptional()
  @Matches(DATE, { message: 'date must look like 2026-12-25' })
  date?: string;
}

export class RunStopsDto {
  @ApiProperty({ type: [String], description: 'Orders in driving order.' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_STOPS)
  @ArrayUnique()
  @IsUUID('all', { each: true })
  orderIds!: string[];
}

export class CreateRunDto extends RunStopsDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID() driverId!: string;

  @ApiProperty({ example: '2026-12-25' })
  @Matches(DATE, { message: 'date must look like 2026-12-25' })
  date!: string;
}

export const SETTABLE_ORDER_STATUSES = [
  'confirmed',
  'procuring',
  'packed',
] as const;

export class SetOrderStatusDto {
  @ApiProperty({ enum: SETTABLE_ORDER_STATUSES })
  @IsIn(SETTABLE_ORDER_STATUSES)
  status!: (typeof SETTABLE_ORDER_STATUSES)[number];
}

// --- Driver requests -----------------------------------------------------

export class LocationPointDto {
  @ApiProperty({ example: -1.9441 }) @IsLatitude() lat!: number;
  @ApiProperty({ example: 30.0619 }) @IsLongitude() lng!: number;

  @ApiPropertyOptional({ description: 'Metres.' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100_000)
  accuracyM?: number;

  @ApiProperty({ description: 'When the phone took the reading.' })
  @IsDateString()
  recordedAt!: string;
}

export class LocationBatchDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID() runId!: string;

  @ApiProperty({
    type: [LocationPointDto],
    description: 'Sent in batches; queued points arrive late, oldest first.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_POINTS)
  @ValidateNested({ each: true })
  @Type(() => LocationPointDto)
  points!: LocationPointDto[];
}

export class DeliverStopDto {
  @ApiProperty({
    example: '4821',
    description: 'The code the customer reads out.',
  })
  @Matches(/^\d{4}$/, { message: 'Enter the 4-digit code.' })
  code!: string;
}

export class FailStopDto {
  @ApiProperty({ enum: FAIL_REASONS })
  @IsIn(FAIL_REASONS)
  reason!: FailReason;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(0, 300)
  note?: string;
}

// --- Responses -----------------------------------------------------------

export class DriverDto {
  @ApiProperty() id!: string;
  @ApiProperty({ type: String, nullable: true }) name!: string | null;
  @ApiProperty() phone!: string;
}

export class AdminDriverDto extends DriverDto {
  @ApiProperty({ description: 'Runs today (Kigali).' }) runsToday!: number;
  @ApiProperty({ description: 'A trip is on the road now.' }) onTrip!: boolean;
}

export class StopOrderDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'ORX-000123' }) number!: string;
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;
  @ApiProperty({ enum: PaymentStatus, enumName: 'PaymentStatus' })
  paymentStatus!: PaymentStatus;
  @ApiProperty({ enum: DeliveryStatus, enumName: 'DeliveryStatus' })
  deliveryStatus!: DeliveryStatus;
  @ApiProperty() zoneName!: string;
  @ApiProperty() address!: string;
  @ApiProperty({ type: String, nullable: true }) note!: string | null;
  @ApiProperty({ type: String, nullable: true }) customerName!: string | null;
  @ApiProperty() contactPhone!: string;
  @ApiProperty() itemCount!: number;
  @ApiProperty() totalRwf!: number;
  @ApiProperty({ type: String, nullable: true, example: '2026-12-25' })
  deliveryDate!: string | null;
}

export class StopDto {
  @ApiProperty() id!: string;
  @ApiProperty() position!: number;
  @ApiProperty({ type: Date, nullable: true }) arrivedAt!: Date | null;
  @ApiProperty({ type: Date, nullable: true }) completedAt!: Date | null;
  @ApiProperty({ type: String, nullable: true, enum: ['delivered', 'failed'] })
  outcome!: 'delivered' | 'failed' | null;
  @ApiProperty({ type: String, nullable: true, enum: FAIL_REASONS })
  failReason!: string | null;
  @ApiProperty({ type: String, nullable: true }) note!: string | null;
  @ApiProperty() codeChecked!: boolean;
  @ApiProperty({ type: StopOrderDto }) order!: StopOrderDto;
}

export class LocationDto {
  @ApiProperty() lat!: number;
  @ApiProperty() lng!: number;
  @ApiProperty() recordedAt!: Date;
}

export class RunDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: '2026-12-25' }) date!: string;
  @ApiProperty({ enum: TripStatus, enumName: 'TripStatus' })
  status!: TripStatus;
  @ApiProperty({ type: Date, nullable: true }) startedAt!: Date | null;
  @ApiProperty({ type: Date, nullable: true }) finishedAt!: Date | null;
  @ApiProperty({ type: DriverDto }) driver!: DriverDto;
  @ApiProperty({ type: [StopDto] }) stops!: StopDto[];
  @ApiProperty({
    type: LocationDto,
    nullable: true,
    description: 'Last GPS point (admin and driver only).',
  })
  lastLocation!: LocationDto | null;
}

export class BoardDto {
  @ApiProperty({ example: '2026-12-25' }) date!: string;
  @ApiProperty({
    type: [StopOrderDto],
    description: 'Paid orders not on a run yet, due on or before this day.',
  })
  ready!: StopOrderDto[];
  @ApiProperty({ type: [RunDto] }) runs!: RunDto[];
  @ApiProperty({ type: [AdminDriverDto] }) drivers!: AdminDriverDto[];
}

export class LocationResultDto {
  @ApiProperty() accepted!: number;
  @ApiProperty({ description: 'Points dropped as outside the trip.' })
  dropped!: number;
}

export const TIMELINE_STEPS = [
  'received',
  'paid',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
] as const;

export class TimelineStepDto {
  @ApiProperty({ enum: TIMELINE_STEPS }) key!: (typeof TIMELINE_STEPS)[number];
  @ApiProperty() done!: boolean;
  @ApiProperty({ type: Date, nullable: true }) at!: Date | null;
}

export class TripViewDto {
  @ApiProperty({ enum: ['not_started', 'on_the_way', 'next', 'paused'] })
  state!: 'not_started' | 'on_the_way' | 'next' | 'paused';
  @ApiProperty() stopsBefore!: number;
  @ApiProperty({
    type: LocationDto,
    nullable: true,
    description: 'Only when this is the next stop.',
  })
  position!: LocationDto | null;
  @ApiProperty({ type: Date, nullable: true }) lastSeenAt!: Date | null;
}

export class TrackingDto {
  @ApiProperty() orderId!: string;
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;
  @ApiProperty({ enum: PaymentStatus, enumName: 'PaymentStatus' })
  paymentStatus!: PaymentStatus;
  @ApiProperty({ enum: DeliveryStatus, enumName: 'DeliveryStatus' })
  deliveryStatus!: DeliveryStatus;
  @ApiProperty({ type: String, nullable: true, example: '2026-12-25' })
  deliveryDate!: string | null;
  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'Give it to the driver at the door. Shown while a driver has the order.',
  })
  deliveryCode!: string | null;
  @ApiProperty({ type: [TimelineStepDto] }) timeline!: TimelineStepDto[];
  @ApiProperty({
    type: DriverDto,
    nullable: true,
    description: 'Only while the order is on the way.',
  })
  driver!: DriverDto | null;
  @ApiProperty({ type: TripViewDto, nullable: true }) trip!: TripViewDto | null;
  @ApiProperty({
    type: String,
    nullable: true,
    enum: FAIL_REASONS,
    description: 'Why the last attempt failed.',
  })
  failReason!: string | null;
}
