import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators.js';
import { pageArgs } from '../common/pagination.js';
import { Lang, type Language } from '../common/language.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CategoryDto,
  DeliveryZoneDto,
  ProductDto,
  ProductPageDto,
  ProductQueryDto,
  toCategoryDto,
  toProductDto,
  toZoneDto,
} from './catalogue.dto.js';

/**
 * The Mall as customers see it: only active categories, products and zones.
 * Names follow Accept-Language (English or Kinyarwanda); search matches both.
 */
@ApiTags('mall')
@Public()
@Controller()
export class CatalogueController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('categories')
  @Header('Vary', 'Accept-Language')
  @ApiOkResponse({ type: [CategoryDto] })
  async categories(@Lang() language: Language): Promise<CategoryDto[]> {
    const rows = await this.prisma.category.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map((c) => toCategoryDto(c, language));
  }

  @Get('products')
  @Header('Vary', 'Accept-Language')
  @ApiOkResponse({ type: ProductPageDto })
  async products(
    @Query() q: ProductQueryDto,
    @Lang() language: Language,
  ): Promise<ProductPageDto> {
    const term = q.q?.trim();
    // One card per product: sizes are offered on the main product.
    const where: Prisma.ProductWhereInput = {
      active: true,
      parentId: null,
      category: { active: true, ...(q.category ? { slug: q.category } : {}) },
      ...(term
        ? {
            OR: [
              { name: { contains: term, mode: 'insensitive' } },
              { nameRw: { contains: term, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: { category: true, sizes: true },
        orderBy: [{ inStock: 'desc' }, { name: 'asc' }],
        ...pageArgs(q),
      }),
      this.prisma.product.count({ where }),
    ]);
    const items = rows.map((p) => toProductDto(p, language, [p, ...p.sizes]));
    return {
      items: term ? startsWithFirst(items, term) : items,
      total,
      page: q.page,
      pageSize: q.pageSize,
    };
  }

  @Get('products/:slug')
  @Header('Vary', 'Accept-Language')
  @ApiOkResponse({ type: ProductDto })
  async product(
    @Param('slug') slug: string,
    @Lang() language: Language,
  ): Promise<ProductDto> {
    // A size is shown only while its main product is.
    const p = await this.prisma.product.findFirst({
      where: {
        slug,
        active: true,
        category: { active: true },
        OR: [{ parentId: null }, { parent: { active: true } }],
      },
      include: {
        category: true,
        sizes: true,
        parent: { include: { sizes: true } },
      },
    });
    if (!p) throw new NotFoundException('Product not found.');
    const family = p.parent ? [p.parent, ...p.parent.sizes] : [p, ...p.sizes];
    return toProductDto(p, language, family);
  }

  @Get('delivery-zones')
  @ApiOkResponse({ type: [DeliveryZoneDto] })
  async zones(): Promise<DeliveryZoneDto[]> {
    const rows = await this.prisma.deliveryZone.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toZoneDto);
  }
}

/** Search results whose shown name starts with the words typed come first. */
function startsWithFirst(items: ProductDto[], term: string): ProductDto[] {
  const t = term.toLowerCase();
  const rank = (p: ProductDto) => (p.name.toLowerCase().startsWith(t) ? 0 : 1);
  return [...items].sort((a, b) => rank(a) - rank(b));
}
