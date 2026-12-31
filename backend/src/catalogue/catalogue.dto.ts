import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';
import type {
  Category,
  DeliveryZone,
  Product,
  ProductMedia,
  Supplier,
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

/** A store as customers see it on a product: enough for a "Sold by" link. */
export class StoreRefDto {
  @ApiProperty({ example: 'kimironko-fresh' }) slug!: string;
  @ApiProperty({ example: 'Kimironko Fresh' }) name!: string;
  @ApiProperty({ type: String, nullable: true }) logoUrl!: string | null;
}

export class StoreDto extends StoreRefDto {
  @ApiProperty({ type: String, nullable: true, example: 'Kimironko, Gasabo' })
  area!: string | null;
  @ApiProperty({ type: String, nullable: true }) coverUrl!: string | null;
  @ApiProperty({ type: String, nullable: true }) description!: string | null;
  @ApiProperty({ description: 'Products on sale in this store.' })
  productCount!: number;
}

export function toStoreRef(s: Supplier): StoreRefDto | null {
  return s.active ? { slug: s.slug, name: s.name, logoUrl: s.logoUrl } : null;
}

export function toStoreDto(
  s: Supplier,
  language: Language,
  productCount: number,
): StoreDto {
  return {
    slug: s.slug,
    name: s.name,
    logoUrl: s.logoUrl,
    area: s.area,
    coverUrl: s.coverUrl,
    description: pickOptional(language, s.description, s.descriptionRw),
    productCount,
  };
}

export class MediaDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ enum: ['image', 'video'] }) kind!: 'image' | 'video';
  @ApiProperty() url!: string;
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Videos: seconds.',
  })
  durationSec!: number | null;
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'File size in bytes.',
  })
  bytes!: number | null;
}

/** Products added in the last week carry a "New" badge. */
export const NEW_FOR_DAYS = 7;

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
  @ApiProperty({
    type: StoreRefDto,
    nullable: true,
    description: 'The store selling it; null when the store is hidden.',
  })
  store!: StoreRefDto | null;
  @ApiProperty({
    type: [MediaDto],
    description:
      'Extra photos and the video, after imageUrl. Only on GET /products/{slug}; empty in lists.',
  })
  media!: MediaDto[];
  @ApiProperty({ description: `Added in the last ${NEW_FOR_DAYS} days.` })
  isNew!: boolean;
}

/**
 * [family] is the main product and its sizes, as loaded; inactive ones are left out.
 */
export function toProductDto(
  p: Product & { category: Category; supplier?: Supplier },
  language: Language = 'en',
  family: Product[] = [p],
  media: ProductMedia[] = [],
  now: Date = new Date(),
): ProductDto {
  // A size's age and gallery are its main product's.
  const main = family[0] ?? p;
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
    store: p.supplier ? toStoreRef(p.supplier) : null,
    media: media.map((m) => ({
      id: m.id,
      kind: m.kind,
      url: m.url,
      durationSec: m.durationSec,
      bytes: m.bytes,
    })),
    isNew: now.getTime() - main.createdAt.getTime() < NEW_FOR_DAYS * 86_400_000,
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

  @ApiPropertyOptional({
    description: "Store slug: only this store's products.",
  })
  @IsOptional()
  @Matches(SLUG)
  store?: string;

  @ApiPropertyOptional({
    enum: ['name', 'new'],
    description: 'name (default): in stock first, A to Z. new: newest first.',
  })
  @IsOptional()
  @IsIn(['name', 'new'])
  sort?: 'name' | 'new';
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
