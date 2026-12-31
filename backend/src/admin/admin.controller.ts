import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators.js';
import { pageArgs } from '../common/pagination.js';
import { normalizeRwandaPhone } from '../common/phone.js';
import { rethrowAsHttp } from '../common/prisma-errors.js';
import type { Prisma, Product } from '../generated/prisma/client.js';
import { ORDER_INCLUDE, OrderDto, toOrderDto } from '../orders/orders.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AdminCategoryDto,
  AdminOrderQueryDto,
  AdminProductDetailDto,
  AdminProductDto,
  AdminProductPageDto,
  AdminProductQueryDto,
  AdminSupplierDto,
  AdminZoneDto,
  CreateCategoryDto,
  CreateProductDto,
  CreateSizeDto,
  CreateSupplierDto,
  CreateZoneDto,
  UpdateCategoryDto,
  UpdateProductDto,
  UpdateSupplierDto,
  UpdateZoneDto,
} from './admin.dto.js';

const SUPPLIER = {
  id: true,
  slug: true,
  name: true,
  phone: true,
  description: true,
  descriptionRw: true,
  area: true,
  logoUrl: true,
  coverUrl: true,
  active: true,
  _count: { select: { products: { where: { parentId: null } } } },
} as const;
export const MEDIA = {
  id: true,
  kind: true,
  url: true,
  durationSec: true,
  bytes: true,
  sortOrder: true,
} as const;

type SupplierRow = Prisma.SupplierGetPayload<{ select: typeof SUPPLIER }>;
const toSupplierDto = ({ _count, ...s }: SupplierRow): AdminSupplierDto => ({
  ...s,
  productCount: _count.products,
});
const CATEGORY = {
  id: true,
  slug: true,
  name: true,
  nameRw: true,
  sortOrder: true,
  active: true,
} as const;
const ZONE = {
  id: true,
  name: true,
  feeRwf: true,
  deliveryDays: true,
  sortOrder: true,
  active: true,
} as const;
const PRODUCT = {
  id: true,
  slug: true,
  name: true,
  nameRw: true,
  description: true,
  descriptionRw: true,
  unit: true,
  unitRw: true,
  priceRwf: true,
  imageUrl: true,
  active: true,
  inStock: true,
  categoryId: true,
  supplierId: true,
  parentId: true,
  updatedAt: true,
} as const;

/** What every size shares with its main product; the rest (amount, price, stock) is per size. */
const SHARED = [
  'name',
  'nameRw',
  'description',
  'descriptionRw',
  'categoryId',
  'supplierId',
] as const;

/**
 * Catalogue, delivery settings and orders for the admin dashboard.
 * Nothing is deleted: records are switched off with `active: false`, so past
 * orders keep pointing at what was sold.
 */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  // --- Suppliers ---------------------------------------------------------

  @Get('suppliers')
  @ApiOkResponse({ type: [AdminSupplierDto] })
  async suppliers(): Promise<AdminSupplierDto[]> {
    const rows = await this.prisma.supplier.findMany({
      select: SUPPLIER,
      orderBy: { name: 'asc' },
    });
    return rows.map(toSupplierDto);
  }

  @Post('suppliers')
  @ApiOkResponse({ type: AdminSupplierDto })
  async createSupplier(
    @Body() dto: CreateSupplierDto,
  ): Promise<AdminSupplierDto> {
    const slug = dto.slug ?? (await this.freeSupplierSlug(dto.name));
    return this.update('supplier', async () =>
      toSupplierDto(
        await this.prisma.supplier.create({
          data: { ...dto, slug, phone: optionalPhone(dto.phone) },
          select: SUPPLIER,
        }),
      ),
    );
  }

  @Patch('suppliers/:id')
  @ApiOkResponse({ type: AdminSupplierDto })
  updateSupplier(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSupplierDto,
  ): Promise<AdminSupplierDto> {
    return this.update('supplier', async () =>
      toSupplierDto(
        await this.prisma.supplier.update({
          where: { id },
          data: { ...dto, phone: optionalPhone(dto.phone) },
          select: SUPPLIER,
        }),
      ),
    );
  }

  /** "Kimironko Fresh" -> "kimironko-fresh", or "-2", "-3"... when taken. */
  private async freeSupplierSlug(name: string): Promise<string> {
    const base = slugFromName(name) || 'store';
    const taken = new Set(
      (
        await this.prisma.supplier.findMany({
          where: { slug: { startsWith: base } },
          select: { slug: true },
        })
      ).map((s) => s.slug),
    );
    if (!taken.has(base)) return base;
    for (let n = 2; ; n++)
      if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
  }

  // --- Categories --------------------------------------------------------

  @Get('categories')
  @ApiOkResponse({ type: [AdminCategoryDto] })
  categories(): Promise<AdminCategoryDto[]> {
    return this.prisma.category.findMany({
      select: CATEGORY,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  @Post('categories')
  @ApiOkResponse({ type: AdminCategoryDto })
  createCategory(@Body() dto: CreateCategoryDto): Promise<AdminCategoryDto> {
    return this.prisma.category
      .create({ data: dto, select: CATEGORY })
      .catch((e: unknown) =>
        rethrowAsHttp(e, { unique: 'That slug is already used.' }),
      );
  }

  @Patch('categories/:id')
  @ApiOkResponse({ type: AdminCategoryDto })
  updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<AdminCategoryDto> {
    return this.update('category', () =>
      this.prisma.category.update({
        where: { id },
        data: dto,
        select: CATEGORY,
      }),
    );
  }

  // --- Products ----------------------------------------------------------

  @Get('products')
  @ApiOkResponse({ type: AdminProductPageDto })
  async products(
    @Query() q: AdminProductQueryDto,
  ): Promise<AdminProductPageDto> {
    // Main products only; their sizes are listed on each product's page.
    const where: Prisma.ProductWhereInput = {
      parentId: null,
      ...(q.q
        ? {
            OR: [
              { name: { contains: q.q, mode: 'insensitive' } },
              { nameRw: { contains: q.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        select: { ...PRODUCT, _count: { select: { sizes: true } } },
        orderBy: { name: 'asc' },
        ...pageArgs(q),
      }),
      this.prisma.product.count({ where }),
    ]);
    const items = rows.map(({ _count, ...p }) => ({
      ...p,
      sizeCount: _count.sizes,
    }));
    return { items, total, page: q.page, pageSize: q.pageSize };
  }

  @Get('products/:id')
  @ApiOkResponse({ type: AdminProductDetailDto })
  async product(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminProductDetailDto> {
    const found = await this.prisma.product.findUnique({
      where: { id },
      select: {
        ...PRODUCT,
        sizes: { select: PRODUCT, orderBy: { priceRwf: 'asc' } },
        media: { select: MEDIA, orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!found) throw new NotFoundException('That product does not exist.');
    return found;
  }

  /** Adds another size (e.g. 5 L) to a main product, sharing its name, copy, category and photo. */
  @Post('products/:id/sizes')
  @ApiOkResponse({ type: AdminProductDto })
  async addSize(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateSizeDto,
  ): Promise<AdminProductDto> {
    const main = await this.prisma.product.findUnique({ where: { id } });
    if (!main) throw new NotFoundException('That product does not exist.');
    if (main.parentId) {
      throw new BadRequestException(
        'Add sizes to the main product, not to one of its sizes.',
      );
    }
    const base = `${main.slug}-${sizeSlug(dto.unit)}`.slice(0, 76);
    for (let n = 1; n <= 20; n++) {
      const slug = n === 1 ? base : `${base}-${n}`;
      const taken = await this.prisma.product.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (taken) continue;
      return this.prisma.product.create({
        data: {
          slug,
          unit: dto.unit,
          unitRw: dto.unitRw ?? null,
          priceRwf: dto.priceRwf,
          inStock: dto.inStock ?? true,
          parentId: main.id,
          imageUrl: main.imageUrl,
          ...pickShared(main),
        },
        select: PRODUCT,
      });
    }
    throw new BadRequestException(
      'Could not make a web address for that size.',
    );
  }

  @Post('products')
  @ApiOkResponse({ type: AdminProductDto })
  createProduct(@Body() dto: CreateProductDto): Promise<AdminProductDto> {
    return this.prisma.product
      .create({ data: dto, select: PRODUCT })
      .catch((e: unknown) =>
        rethrowAsHttp(e, {
          unique: 'That slug is already used.',
          reference: 'The category or supplier does not exist.',
        }),
      );
  }

  @Patch('products/:id')
  @ApiOkResponse({ type: AdminProductDto })
  async updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<AdminProductDto> {
    const current = await this.prisma.product.findUnique({
      where: { id },
      select: { parentId: true },
    });
    if (!current) throw new NotFoundException('That product does not exist.');
    // A size takes its shared details from the main product.
    const data: UpdateProductDto = { ...dto };
    if (current.parentId) for (const key of SHARED) delete data[key];
    return this.update('product', () =>
      this.prisma.$transaction(async (tx) => {
        const updated = await tx.product.update({
          where: { id },
          data,
          select: PRODUCT,
        });
        if (!current.parentId) {
          const shared = Object.fromEntries(
            SHARED.filter((k) => data[k] !== undefined).map((k) => [
              k,
              data[k],
            ]),
          );
          if (Object.keys(shared).length) {
            await tx.product.updateMany({
              where: { parentId: id },
              data: shared,
            });
          }
        }
        return updated;
      }),
    );
  }

  // --- Delivery zones ----------------------------------------------------

  @Get('delivery-zones')
  @ApiOkResponse({ type: [AdminZoneDto] })
  zones(): Promise<AdminZoneDto[]> {
    return this.prisma.deliveryZone.findMany({
      select: ZONE,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  @Post('delivery-zones')
  @ApiOkResponse({ type: AdminZoneDto })
  createZone(@Body() dto: CreateZoneDto): Promise<AdminZoneDto> {
    return this.prisma.deliveryZone
      .create({ data: withSortedDays(dto), select: ZONE })
      .catch((e: unknown) =>
        rethrowAsHttp(e, { unique: 'A zone with that name already exists.' }),
      );
  }

  @Patch('delivery-zones/:id')
  @ApiOkResponse({ type: AdminZoneDto })
  updateZone(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateZoneDto,
  ): Promise<AdminZoneDto> {
    return this.update('delivery zone', () =>
      this.prisma.deliveryZone.update({
        where: { id },
        data: withSortedDays(dto),
        select: ZONE,
      }),
    );
  }

  // --- Orders ------------------------------------------------------------

  @Get('orders')
  @ApiOkResponse({ type: [OrderDto] })
  async orders(@Query() q: AdminOrderQueryDto): Promise<OrderDto[]> {
    const rows = await this.prisma.order.findMany({
      where: { status: q.status, paymentStatus: q.paymentStatus },
      include: ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
      ...pageArgs(q),
    });
    return rows.map(toOrderDto);
  }

  private async update<T>(what: string, run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (e) {
      if (
        e !== null &&
        typeof e === 'object' &&
        'code' in e &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(`That ${what} does not exist.`);
      }
      return rethrowAsHttp(e, {
        unique: 'That value is already used.',
        reference: 'A linked record does not exist.',
      });
    }
  }
}

function optionalPhone(input: string | undefined): string | undefined {
  if (input === undefined) return undefined;
  const phone = normalizeRwandaPhone(input);
  if (!phone) throw new BadRequestException('Enter a Rwandan mobile number.');
  return phone;
}

function withSortedDays<T extends { deliveryDays?: number[] }>(dto: T): T {
  return dto.deliveryDays
    ? { ...dto, deliveryDays: [...dto.deliveryDays].sort((a, b) => a - b) }
    : dto;
}

/** "Kimironko Fresh & Co." -> "kimironko-fresh-and-co", at most 60 characters. */
export function slugFromName(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
}

/** "5 L" -> "5l", "500 g" -> "500g", for a size's web address. */
export function sizeSlug(unit: string): string {
  return (
    unit
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .replace(/(\d)-(?=[a-z])/g, '$1') || 'size'
  );
}

function pickShared(p: Product): Pick<Product, (typeof SHARED)[number]> {
  return {
    name: p.name,
    nameRw: p.nameRw,
    description: p.description,
    descriptionRw: p.descriptionRw,
    categoryId: p.categoryId,
    supplierId: p.supplierId,
  };
}
