import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { SLUG } from '../catalogue/catalogue.dto.js';
import { PageQueryDto } from '../common/pagination.js';
import { OrderStatus, PaymentStatus } from '../generated/prisma/enums.js';

const MAX_RWF = 10_000_000;

export class CreateSupplierDto {
  @ApiProperty() @IsString() @Length(2, 120) name!: string;
  @ApiPropertyOptional({
    example: 'kimironko-fresh',
    description: 'Web address in the app. Empty: made from the name.',
  })
  @IsOptional()
  @Matches(SLUG)
  @Length(2, 60)
  slug?: string;
  @ApiPropertyOptional({ description: 'Staff only, never shown to customers.' })
  @IsOptional()
  @IsString()
  @Length(9, 20)
  phone?: string;
  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 600)
  description?: string | null;
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Kinyarwanda. Empty: customers see the English text.',
  })
  @IsOptional()
  @IsString()
  @Length(0, 600)
  descriptionRw?: string | null;
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'Kimironko, Gasabo',
  })
  @IsOptional()
  @IsString()
  @Length(0, 80)
  area?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateSupplierDto extends PartialType(CreateSupplierDto) {}

export class CreateCategoryDto {
  @ApiProperty({ example: 'fruit-veg' })
  @Matches(SLUG)
  @Length(2, 60)
  slug!: string;
  @ApiProperty() @IsString() @Length(2, 80) name!: string;
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Kinyarwanda name. Empty: customers see the English name.',
  })
  @IsOptional()
  @IsString()
  @Length(0, 80)
  nameRw?: string | null;
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10_000)
  sortOrder?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class CreateProductDto {
  @ApiProperty({ example: 'avocado-hass' })
  @Matches(SLUG)
  @Length(2, 80)
  slug!: string;
  @ApiProperty() @IsString() @Length(2, 120) name!: string;
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Kinyarwanda name. Empty: customers see the English name.',
  })
  @IsOptional()
  @IsString()
  @Length(0, 120)
  nameRw?: string | null;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(0, 2000)
  description?: string;
  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 2000)
  descriptionRw?: string | null;
  @ApiProperty({ example: '1 kg' }) @IsString() @Length(1, 40) unit!: string;
  @ApiPropertyOptional({ type: String, nullable: true, example: 'ikiro 1' })
  @IsOptional()
  @IsString()
  @Length(0, 40)
  unitRw?: string | null;
  @ApiProperty({ description: 'Whole RWF.', example: 2500 })
  @IsInt()
  @Min(1)
  @Max(MAX_RWF)
  priceRwf!: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['https'] })
  imageUrl?: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID() categoryId!: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID() supplierId!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() active?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() inStock?: boolean;
}
export class UpdateProductDto extends PartialType(CreateProductDto) {}

/** Another size of a product: its own amount, price and stock. The rest is shared. */
export class CreateSizeDto {
  @ApiProperty({ example: '5 L' }) @IsString() @Length(1, 40) unit!: string;
  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 40)
  unitRw?: string | null;
  @ApiProperty({ description: 'Whole RWF.', example: 12500 })
  @IsInt()
  @Min(1)
  @Max(MAX_RWF)
  priceRwf!: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() inStock?: boolean;
}

export class CreateZoneDto {
  @ApiProperty({ example: 'Kigali: Gasabo' })
  @IsString()
  @Length(2, 80)
  name!: string;
  @ApiProperty({ description: 'Whole RWF.', example: 1500 })
  @IsInt()
  @Min(0)
  @Max(MAX_RWF)
  feeRwf!: number;
  @ApiPropertyOptional({
    type: [Number],
    description: 'ISO weekdays served: 1 = Monday ... 7 = Sunday.',
    example: [2, 5],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(7)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  deliveryDays?: number[];
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10_000)
  sortOrder?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateZoneDto extends PartialType(CreateZoneDto) {}

export class AdminProductQueryDto extends PageQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 60) q?: string;
}

export class AdminOrderQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ enum: OrderStatus, enumName: 'OrderStatus' })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ enum: PaymentStatus, enumName: 'PaymentStatus' })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;
}

/** Admin views include inactive records and the fields customers don't see. */
export class AdminProductDto {
  @ApiProperty() id!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: String, nullable: true }) nameRw!: string | null;
  @ApiProperty({ type: String, nullable: true }) description!: string | null;
  @ApiProperty({ type: String, nullable: true }) descriptionRw!: string | null;
  @ApiProperty() unit!: string;
  @ApiProperty({ type: String, nullable: true }) unitRw!: string | null;
  @ApiProperty() priceRwf!: number;
  @ApiProperty({ type: String, nullable: true }) imageUrl!: string | null;
  @ApiProperty() active!: boolean;
  @ApiProperty() inStock!: boolean;
  @ApiProperty() categoryId!: string;
  @ApiProperty() supplierId!: string;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Set when this is a size of another product.',
  })
  parentId!: string | null;
  @ApiProperty() updatedAt!: Date;
}

export class AdminProductListItemDto extends AdminProductDto {
  @ApiProperty({ description: 'How many other sizes it has.' })
  sizeCount!: number;
}

export class AdminMediaDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ['image', 'video'] }) kind!: 'image' | 'video';
  @ApiProperty() url!: string;
  @ApiProperty({ type: Number, nullable: true }) durationSec!: number | null;
  @ApiProperty({ type: Number, nullable: true }) bytes!: number | null;
  @ApiProperty() sortOrder!: number;
}

export class AdminProductDetailDto extends AdminProductDto {
  @ApiProperty({
    type: [AdminProductDto],
    description: 'Its other sizes (empty for a size itself).',
  })
  sizes!: AdminProductDto[];
  @ApiProperty({
    type: [AdminMediaDto],
    description: 'Extra photos and videos, in the order customers see them.',
  })
  media!: AdminMediaDto[];
}

export class AdminProductPageDto {
  @ApiProperty({ type: [AdminProductListItemDto] })
  items!: AdminProductListItemDto[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
}

export class AdminSupplierDto {
  @ApiProperty() id!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: String, nullable: true }) phone!: string | null;
  @ApiProperty({ type: String, nullable: true }) description!: string | null;
  @ApiProperty({ type: String, nullable: true }) descriptionRw!: string | null;
  @ApiProperty({ type: String, nullable: true }) area!: string | null;
  @ApiProperty({ type: String, nullable: true }) logoUrl!: string | null;
  @ApiProperty({ type: String, nullable: true }) coverUrl!: string | null;
  @ApiProperty() active!: boolean;
  @ApiProperty({ description: 'Main products in this store, shown or hidden.' })
  productCount!: number;
}

export class AdminCategoryDto {
  @ApiProperty() id!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: String, nullable: true }) nameRw!: string | null;
  @ApiProperty() sortOrder!: number;
  @ApiProperty() active!: boolean;
}

export class AdminZoneDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() feeRwf!: number;
  @ApiProperty({ type: [Number] }) deliveryDays!: number[];
  @ApiProperty() sortOrder!: number;
  @ApiProperty() active!: boolean;
}
