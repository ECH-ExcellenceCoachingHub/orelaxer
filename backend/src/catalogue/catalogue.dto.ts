import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length, Matches } from 'class-validator';
import type {
  Category,
  DeliveryZone,
  Product,
} from '../generated/prisma/client.js';
import { PageQueryDto } from '../common/pagination.js';
import { type Language, pick, pickOptional } from '../common/language.js';

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class CategoryDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'fruit-veg' }) slug!: string;
  @ApiProperty({ example: 'Fruit & vegetables' }) name!: string;
  @ApiProperty() sortOrder!: number;
}

export function toCategoryDto(
  c: Category,
  language: Language = 'en',
): CategoryDto {
  return {
    id: c.id,
    slug: c.slug,
    name: pick(language, c.name, c.nameRw),
    sortOrder: c.sortOrder,
  };
}

/** One size a product comes in, e.g. 3 L. Each size is bought as its own product id. */
export class ProductSizeDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'cooking-oil-3l' }) slug!: string;
  @ApiProperty({ example: '3 L' }) unit!: string;
  @ApiProperty({ description: 'Whole RWF.', example: 8000 }) priceRwf!: number;
  @ApiProperty() inStock!: boolean;
}

export class ProductDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'avocado-hass' }) slug!: string;
  @ApiProperty({ example: 'Hass avocados' }) name!: string;
  @ApiProperty({ type: String, nullable: true }) description!: string | null;
  @ApiProperty({ example: '1 kg' }) unit!: string;
  @ApiProperty({ description: 'Whole RWF.', example: 2500 }) priceRwf!: number;
  @ApiProperty({ type: String, nullable: true }) imageUrl!: string | null;
  @ApiProperty() inStock!: boolean;
  @ApiProperty({ example: 'fruit-veg' }) categorySlug!: string;
  @ApiProperty({
    type: [ProductSizeDto],
    description:
      'Every size on sale, this one included, cheapest first. Fewer than two: no choice to make.',
  })
  sizes!: ProductSizeDto[];
}

/**
 * [family] is the main product and its sizes, as loaded; inactive ones are left out.
 */
export function toProductDto(
  p: Product & { category: Category },
  language: Language = 'en',
  family: Product[] = [p],
): ProductDto {
  const sizes = family
    .filter((s) => s.active)
    .sort((a, b) => a.priceRwf - b.priceRwf)
    .map((s) => ({
      id: s.id,
      slug: s.slug,
      unit: pick(language, s.unit, s.unitRw),
      priceRwf: s.priceRwf,
      inStock: s.inStock,
    }));
  return {
    id: p.id,
    slug: p.slug,
    name: pick(language, p.name, p.nameRw),
    description: pickOptional(language, p.description, p.descriptionRw),
    unit: pick(language, p.unit, p.unitRw),
    priceRwf: p.priceRwf,
    imageUrl: p.imageUrl,
    inStock: p.inStock,
    categorySlug: p.category.slug,
    sizes,
  };
}

export class ProductPageDto {
  @ApiProperty({ type: [ProductDto] }) items!: ProductDto[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
}

export class ProductQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ description: 'Category slug.' })
  @IsOptional()
  @Matches(SLUG)
  category?: string;

  @ApiPropertyOptional({
    description: 'Search in product names, English and Kinyarwanda.',
  })
  @IsOptional()
  @IsString()
  @Length(1, 60)
  q?: string;
}

export class DeliveryZoneDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'Kigali: Gasabo' }) name!: string;
  @ApiProperty({ description: 'Whole RWF.', example: 1500 }) feeRwf!: number;
  @ApiProperty({
    type: [Number],
    description: 'ISO weekdays served: 1 = Monday ... 7 = Sunday.',
    example: [2, 5],
  })
  deliveryDays!: number[];
}

export function toZoneDto(z: DeliveryZone): DeliveryZoneDto {
  return {
    id: z.id,
    name: z.name,
    feeRwf: z.feeRwf,
    deliveryDays: [...z.deliveryDays].sort((a, b) => a - b),
  };
}
