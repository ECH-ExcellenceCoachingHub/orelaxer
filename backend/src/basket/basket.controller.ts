import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/decorators.js';
import { Lang, type Language, pick } from '../common/language.js';
import { PrismaService } from '../prisma/prisma.service.js';

export const MAX_QUANTITY = 99;

export class SetQuantityDto {
  @ApiProperty({
    minimum: 0,
    maximum: MAX_QUANTITY,
    description: '0 removes the item.',
  })
  @IsInt()
  @Min(0)
  @Max(MAX_QUANTITY)
  quantity!: number;
}

export class BasketLineDto {
  @ApiProperty() productId!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() name!: string;
  @ApiProperty() unit!: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl!: string | null;
  @ApiProperty({ description: "Today's price, whole RWF." })
  unitPriceRwf!: number;
  @ApiProperty() quantity!: number;
  @ApiProperty() lineTotalRwf!: number;
  @ApiProperty({
    description: 'False if the product was switched off or ran out.',
  })
  available!: boolean;
}

export class BasketDto {
  @ApiProperty({ type: [BasketLineDto] }) lines!: BasketLineDto[];
  @ApiProperty({ description: 'Total of available lines, whole RWF.' })
  subtotalRwf!: number;
  @ApiProperty() itemCount!: number;
  @ApiProperty({
    description: 'False when something in the basket is unavailable.',
  })
  readyForCheckout!: boolean;
}

/** One basket per customer, shared by the website and the app. */
@ApiTags('basket')
@ApiBearerAuth()
@Controller('basket')
export class BasketController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ type: BasketDto })
  get(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
  ): Promise<BasketDto> {
    return this.read(user.id, language);
  }

  /** Sets the quantity of one product. 0 removes it. */
  @Put('items/:productId')
  @ApiOkResponse({ type: BasketDto })
  async set(
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SetQuantityDto,
    @Lang() language: Language,
  ): Promise<BasketDto> {
    if (dto.quantity === 0) {
      await this.prisma.basketItem.deleteMany({
        where: { userId: user.id, productId },
      });
      return this.read(user.id, language);
    }

    const product = await this.prisma.product.findFirst({
      where: {
        id: productId,
        active: true,
        category: { active: true },
        OR: [{ parentId: null }, { parent: { active: true } }],
      },
      select: { inStock: true, name: true },
    });
    if (!product) throw new NotFoundException('Product not found.');
    if (!product.inStock) {
      throw new ConflictException(`${product.name} is out of stock.`);
    }

    await this.prisma.basketItem.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      create: { userId: user.id, productId, quantity: dto.quantity },
      update: { quantity: dto.quantity },
    });
    return this.read(user.id, language);
  }

  @Delete()
  @HttpCode(200)
  @ApiOkResponse({ type: BasketDto })
  async clear(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
  ): Promise<BasketDto> {
    await this.prisma.basketItem.deleteMany({ where: { userId: user.id } });
    return this.read(user.id, language);
  }

  private async read(
    userId: string,
    language: Language = 'en',
  ): Promise<BasketDto> {
    const items = await this.prisma.basketItem.findMany({
      where: { userId },
      include: {
        product: { include: { category: { select: { active: true } } } },
      },
      orderBy: { createdAt: 'asc' },
    });
    const lines = items.map(({ product: p, quantity }) => ({
      productId: p.id,
      slug: p.slug,
      name: pick(language, p.name, p.nameRw),
      unit: pick(language, p.unit, p.unitRw),
      imageUrl: p.imageUrl,
      unitPriceRwf: p.priceRwf,
      quantity,
      lineTotalRwf: p.priceRwf * quantity,
      available: p.active && p.inStock && p.category.active,
    }));
    const available = lines.filter((l) => l.available);
    return {
      lines,
      subtotalRwf: available.reduce((sum, l) => sum + l.lineTotalRwf, 0),
      itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
      readyForCheckout: lines.length > 0 && available.length === lines.length,
    };
  }
}
