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
import type { Prisma } from '../generated/prisma/client.js';
import { ORDER_INCLUDE, OrderDto, toOrderDto } from '../orders/orders.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AdminCategoryDto,
  AdminOrderQueryDto,
  AdminProductDto,
  AdminProductPageDto,
  AdminProductQueryDto,
  AdminSupplierDto,
  AdminZoneDto,
  CreateCategoryDto,
  CreateProductDto,
  CreateSupplierDto,
  CreateZoneDto,
  UpdateCategoryDto,
  UpdateProductDto,
  UpdateSupplierDto,
  UpdateZoneDto,
} from './admin.dto.js';

const SUPPLIER = { id: true, name: true, phone: true, active: true } as const;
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
  updatedAt: true,
} as const;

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
  suppliers(): Promise<AdminSupplierDto[]> {
    return this.prisma.supplier.findMany({
      select: SUPPLIER,
      orderBy: { name: 'asc' },
    });
  }

  @Post('suppliers')
  @ApiOkResponse({ type: AdminSupplierDto })
  createSupplier(@Body() dto: CreateSupplierDto): Promise<AdminSupplierDto> {
    return this.prisma.supplier.create({
      data: { ...dto, phone: optionalPhone(dto.phone) },
      select: SUPPLIER,
    });
  }

  @Patch('suppliers/:id')
  @ApiOkResponse({ type: AdminSupplierDto })
  updateSupplier(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSupplierDto,
  ): Promise<AdminSupplierDto> {
    return this.update('supplier', () =>
      this.prisma.supplier.update({
        where: { id },
        data: { ...dto, phone: optionalPhone(dto.phone) },
        select: SUPPLIER,
      }),
    );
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
    const where: Prisma.ProductWhereInput = q.q
      ? {
          OR: [
            { name: { contains: q.q, mode: 'insensitive' } },
            { nameRw: { contains: q.q, mode: 'insensitive' } },
          ],
        }
      : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        select: PRODUCT,
        orderBy: { name: 'asc' },
        ...pageArgs(q),
      }),
      this.prisma.product.count({ where }),
    ]);
    return { items, total, page: q.page, pageSize: q.pageSize };
  }

  @Get('products/:id')
  @ApiOkResponse({ type: AdminProductDto })
  async product(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminProductDto> {
    const found = await this.prisma.product.findUnique({
      where: { id },
      select: PRODUCT,
    });
    if (!found) throw new NotFoundException('That product does not exist.');
    return found;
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
  updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<AdminProductDto> {
    return this.update('product', () =>
      this.prisma.product.update({ where: { id }, data: dto, select: PRODUCT }),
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
