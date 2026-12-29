import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../auth/auth-user.js';
import { Lang, type Language } from '../common/language.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { pageArgs } from '../common/pagination.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AdminRecurringBasketDto,
  AdminRecurringQueryDto,
  BASKET_INCLUDE,
  CancelRecurringBasketDto,
  CreateRecurringBasketDto,
  DeliveryItemsDto,
  PauseRecurringBasketDto,
  RecurringBasketDto,
  RecurringRunResultDto,
  toBasketDto,
  UpdateRecurringBasketDto,
} from './recurring.dto.js';
import { RecurringService } from './recurring.service.js';

/** A customer's repeating baskets (WB-001 to WB-017). */
@ApiTags('recurring')
@ApiBearerAuth()
@Controller()
export class RecurringController {
  constructor(private readonly recurring: RecurringService) {}

  @Get('recurring-baskets')
  @ApiOkResponse({ type: [RecurringBasketDto] })
  async list(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
  ): Promise<RecurringBasketDto[]> {
    const now = this.recurring.now();
    return (await this.recurring.list(user.id)).map((b) =>
      toBasketDto(b, now, language),
    );
  }

  /** Starts a basket. The first delivery is the next chosen day whose deadline hasn't passed. */
  @Post('recurring-baskets')
  @HttpCode(200)
  @ApiOkResponse({ type: RecurringBasketDto })
  create(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Body() dto: CreateRecurringBasketDto,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.create(user.id, dto), language);
  }

  @Get('recurring-baskets/:id')
  @ApiOkResponse({ type: RecurringBasketDto })
  get(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.get(user.id, id), language);
  }

  /** Changes every future delivery, including the upcoming one while it's editable. */
  @Patch('recurring-baskets/:id')
  @ApiOkResponse({ type: RecurringBasketDto })
  update(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecurringBasketDto,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.update(user.id, id, dto), language);
  }

  @Post('recurring-baskets/:id/pause')
  @HttpCode(200)
  @ApiOkResponse({ type: RecurringBasketDto })
  pause(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PauseRecurringBasketDto,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.pause(user.id, id, dto.until), language);
  }

  @Post('recurring-baskets/:id/resume')
  @HttpCode(200)
  @ApiOkResponse({ type: RecurringBasketDto })
  resume(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.resume(user.id, id), language);
  }

  @Post('recurring-baskets/:id/cancel')
  @HttpCode(200)
  @ApiOkResponse({ type: RecurringBasketDto })
  cancel(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelRecurringBasketDto,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.cancel(user.id, id, dto.reason), language);
  }

  /** Changes the items of one delivery only. */
  @Put('recurring-deliveries/:id/items')
  @ApiOkResponse({ type: RecurringBasketDto })
  setItems(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeliveryItemsDto,
  ): Promise<RecurringBasketDto> {
    return this.dto(
      this.recurring.setDeliveryItems(user.id, id, dto.items),
      language,
    );
  }

  @Post('recurring-deliveries/:id/skip')
  @HttpCode(200)
  @ApiOkResponse({ type: RecurringBasketDto })
  skip(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RecurringBasketDto> {
    return this.dto(this.recurring.skip(user.id, id), language);
  }

  private async dto(
    basket: ReturnType<RecurringService['get']>,
    language: Language,
  ): Promise<RecurringBasketDto> {
    return toBasketDto(await basket, this.recurring.now(), language);
  }
}

/** Repeating baskets for the admin dashboard (ADM-014). */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin')
export class AdminRecurringController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly recurring: RecurringService,
  ) {}

  @Get('recurring-baskets')
  @ApiOkResponse({ type: [AdminRecurringBasketDto] })
  async list(
    @Query() q: AdminRecurringQueryDto,
  ): Promise<AdminRecurringBasketDto[]> {
    const rows = await this.prisma.recurringBasket.findMany({
      where: { status: q.status },
      include: {
        ...BASKET_INCLUDE,
        user: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
      ...pageArgs(q),
    });
    const now = this.recurring.now();
    return rows.map((b) => ({ ...toBasketDto(b, now), customer: b.user }));
  }

  /**
   * Runs the deadline job now: creates orders for deliveries past their
   * deadline, sends reminders and ends finished pauses. It also runs by
   * itself every RECURRING_RUN_SECONDS.
   */
  @Post('recurring/run')
  @HttpCode(200)
  @ApiOkResponse({ type: RecurringRunResultDto })
  run(): Promise<RecurringRunResultDto> {
    return this.recurring.runDue();
  }
}
