import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators.js';
import { pageArgs } from '../common/pagination.js';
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

/** The Mall as customers see it: only active categories, products and zones. */
@ApiTags('mall')
@Public()
@Controller()
export class CatalogueController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('categories')
  @ApiOkResponse({ type: [CategoryDto] })
  async categories(): Promise<CategoryDto[]> {
    const rows = await this.prisma.category.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toCategoryDto);
  }

  @Get('products')
  @ApiOkResponse({ type: ProductPageDto })
  async products(@Query() q: ProductQueryDto): Promise<ProductPageDto> {
    const where: Prisma.ProductWhereInput = {
      active: true,
      category: { active: true, ...(q.category ? { slug: q.category } : {}) },
      ...(q.q ? { name: { contains: q.q, mode: 'insensitive' } } : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: [{ inStock: 'desc' }, { name: 'asc' }],
        ...pageArgs(q),
      }),
      this.prisma.product.count({ where }),
    ]);
    return {
      items: rows.map(toProductDto),
      total,
      page: q.page,
      pageSize: q.pageSize,
    };
  }

  @Get('products/:slug')
  @ApiOkResponse({ type: ProductDto })
  async product(@Param('slug') slug: string): Promise<ProductDto> {
    const p = await this.prisma.product.findFirst({
      where: { slug, active: true, category: { active: true } },
      include: { category: true },
    });
    if (!p) throw new NotFoundException('Product not found.');
    return toProductDto(p);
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
