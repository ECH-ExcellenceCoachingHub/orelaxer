import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public, Roles } from '../auth/decorators.js';
import {
  CreateWebOrderDto,
  toReceiptDto,
  toWebOrderDto,
  UpdateWebOrderDto,
  WebOrderDto,
  WebOrderPageDto,
  WebOrderQueryDto,
  WebOrderReceiptDto,
} from './web-orders.dto.js';
import { WebOrdersService } from './web-orders.service.js';

/** Website orders: sent by the shopper without an account. */
@ApiTags('web-orders')
@Controller('web-orders')
export class WebOrdersController {
  constructor(private readonly orders: WebOrdersService) {}

  /** Saves the basket the shopper is sending by WhatsApp or email. */
  @Post()
  @Public()
  @HttpCode(200)
  // Calls come from the website's server, so this limit is shared by all shoppers.
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOkResponse({ type: WebOrderReceiptDto })
  async create(@Body() dto: CreateWebOrderDto): Promise<WebOrderReceiptDto> {
    return toReceiptDto(await this.orders.create(dto));
  }
}

/** Website orders in the admin dashboard. */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin/web-orders')
export class AdminWebOrdersController {
  constructor(private readonly orders: WebOrdersService) {}

  @Get()
  @ApiOkResponse({ type: WebOrderPageDto })
  async list(@Query() q: WebOrderQueryDto): Promise<WebOrderPageDto> {
    const page = await this.orders.list(q);
    return { ...page, items: page.items.map(toWebOrderDto) };
  }

  @Get(':id')
  @ApiOkResponse({ type: WebOrderDto })
  async get(@Param('id', ParseUUIDPipe) id: string): Promise<WebOrderDto> {
    return toWebOrderDto(await this.orders.get(id));
  }

  @Patch(':id')
  @ApiOkResponse({ type: WebOrderDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWebOrderDto,
  ): Promise<WebOrderDto> {
    return toWebOrderDto(await this.orders.update(id, dto));
  }
}
