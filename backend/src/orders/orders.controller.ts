import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiHeader,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/decorators.js';
import { PaymentsService } from '../payments/payments.service.js';
import {
  CheckoutDto,
  OrderDto,
  PaymentDto,
  StartPaymentDto,
  toOrderDto,
  toPaymentDto,
} from './orders.dto.js';
import { OrdersService } from './orders.service.js';

const IDEMPOTENCY_KEY = /^[A-Za-z0-9_-]{8,64}$/;

@ApiTags('orders')
@ApiBearerAuth()
@Controller()
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly payments: PaymentsService,
  ) {}

  /** Places an order from the basket. Pay for it next with /orders/:id/payments. */
  @Post('checkout')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description:
      'Random id per checkout attempt; a retry with the same key returns the same order.',
  })
  @ApiOkResponse({ type: OrderDto })
  async checkout(
    @CurrentUser() user: AuthUser,
    @Body() dto: CheckoutDto,
    @Headers('idempotency-key') key?: string,
  ): Promise<OrderDto> {
    if (key !== undefined && !IDEMPOTENCY_KEY.test(key)) {
      throw new BadRequestException(
        'Idempotency-Key must be 8 to 64 letters, digits, - or _.',
      );
    }
    return toOrderDto(await this.orders.checkout(user.id, dto, key));
  }

  @Get('orders')
  @ApiOkResponse({ type: [OrderDto] })
  async list(@CurrentUser() user: AuthUser): Promise<OrderDto[]> {
    return (await this.orders.list(user.id)).map(toOrderDto);
  }

  @Get('orders/:id')
  @ApiOkResponse({ type: OrderDto })
  async get(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OrderDto> {
    return toOrderDto(await this.orders.get(user.id, id));
  }

  @Post('orders/:id/cancel')
  @HttpCode(200)
  @ApiOkResponse({ type: OrderDto })
  async cancel(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OrderDto> {
    return toOrderDto(await this.orders.cancel(user.id, id));
  }

  /** Sends a mobile money prompt for the order total to the given phone. */
  @Post('orders/:id/payments')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ type: PaymentDto })
  async pay(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: StartPaymentDto,
  ): Promise<PaymentDto> {
    return toPaymentDto(await this.payments.start(user.id, id, dto));
  }

  /** Checks with the provider whether the payment went through. */
  @Post('payments/:id/refresh')
  @HttpCode(200)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOkResponse({ type: PaymentDto })
  async refresh(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PaymentDto> {
    return toPaymentDto(await this.payments.refresh(user.id, id));
  }
}
