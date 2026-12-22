import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import {
  AddDriverDto,
  AdminDriverDto,
  BoardDto,
  BoardQueryDto,
  CreateRunDto,
  DeliverStopDto,
  FailStopDto,
  LocationBatchDto,
  LocationResultDto,
  RunDto,
  RunStopsDto,
  SetOrderStatusDto,
  TrackingDto,
} from './dispatch.dto.js';
import { DispatchService } from './dispatch.service.js';

/** Drivers, the dispatch board and the live fleet (ADM-029 to ADM-035, ADM-055). */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin')
export class AdminDispatchController {
  constructor(private readonly dispatch: DispatchService) {}

  @Get('drivers')
  @ApiOkResponse({ type: [AdminDriverDto] })
  drivers(): Promise<AdminDriverDto[]> {
    return this.dispatch.drivers();
  }

  /** Gives a phone number the driver role (the account is created if new). */
  @Post('drivers')
  @HttpCode(200)
  @ApiOkResponse({ type: AdminDriverDto })
  addDriver(@Body() dto: AddDriverDto): Promise<AdminDriverDto> {
    return this.dispatch.addDriver(dto);
  }

  @Delete('drivers/:id')
  @HttpCode(204)
  @ApiNoContentResponse()
  removeDriver(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.dispatch.removeDriver(id);
  }

  /** Paid orders ready to go out, and the day's trips. */
  @Get('dispatch')
  @ApiOkResponse({ type: BoardDto })
  board(@Query() q: BoardQueryDto): Promise<BoardDto> {
    return this.dispatch.board(q.date);
  }

  @Get('fleet')
  @ApiOkResponse({ type: [RunDto] })
  fleet(): Promise<RunDto[]> {
    return this.dispatch.fleet();
  }

  @Post('delivery-runs')
  @HttpCode(200)
  @ApiOkResponse({ type: RunDto })
  createRun(@Body() dto: CreateRunDto): Promise<RunDto> {
    return this.dispatch.createRun(dto);
  }

  /** Add, remove or reorder stops before the trip starts. */
  @Put('delivery-runs/:id/stops')
  @ApiOkResponse({ type: RunDto })
  setStops(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RunStopsDto,
  ): Promise<RunDto> {
    return this.dispatch.setStops(id, dto.orderIds);
  }

  @Delete('delivery-runs/:id')
  @HttpCode(204)
  @ApiNoContentResponse()
  deleteRun(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.dispatch.deleteRun(id);
  }

  @Patch('orders/:id/status')
  @HttpCode(204)
  @ApiNoContentResponse()
  setOrderStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetOrderStatusDto,
  ): Promise<void> {
    return this.dispatch.setOrderStatus(id, dto.status);
  }
}

/** The driver app (DLV-001 to DLV-011). Every change is safe to send twice. */
@ApiTags('driver')
@ApiBearerAuth()
@Roles('driver')
@Controller('driver')
export class DriverController {
  constructor(private readonly dispatch: DispatchService) {}

  @Get('runs')
  @ApiOkResponse({ type: [RunDto] })
  runs(@CurrentUser() user: AuthUser): Promise<RunDto[]> {
    return this.dispatch.driverRuns(user.id);
  }

  @Get('runs/:id')
  @ApiOkResponse({ type: RunDto })
  run(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RunDto> {
    return this.dispatch.driverRun(user.id, id);
  }

  @Post('runs/:id/start')
  @HttpCode(200)
  @ApiOkResponse({ type: RunDto })
  start(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RunDto> {
    return this.dispatch.startRun(user.id, id);
  }

  @Post('runs/:id/finish')
  @HttpCode(200)
  @ApiOkResponse({ type: RunDto })
  finish(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RunDto> {
    return this.dispatch.finishRun(user.id, id);
  }

  @Post('locations')
  @HttpCode(200)
  @ApiOkResponse({ type: LocationResultDto })
  locations(
    @CurrentUser() user: AuthUser,
    @Body() dto: LocationBatchDto,
  ): Promise<LocationResultDto> {
    return this.dispatch.addLocations(user.id, dto);
  }

  @Post('stops/:id/arrive')
  @HttpCode(200)
  @ApiOkResponse({ type: RunDto })
  arrive(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RunDto> {
    return this.dispatch.arrive(user.id, id);
  }

  @Post('stops/:id/deliver')
  @HttpCode(200)
  @ApiOkResponse({ type: RunDto })
  deliver(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeliverStopDto,
  ): Promise<RunDto> {
    return this.dispatch.deliver(user.id, id, dto.code);
  }

  @Post('stops/:id/fail')
  @HttpCode(200)
  @ApiOkResponse({ type: RunDto })
  fail(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FailStopDto,
  ): Promise<RunDto> {
    return this.dispatch.fail(user.id, id, dto);
  }
}

/** Where a customer's order is (DL-010 to DL-018). */
@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class TrackingController {
  constructor(private readonly dispatch: DispatchService) {}

  @Get(':id/tracking')
  @ApiOkResponse({ type: TrackingDto })
  tracking(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TrackingDto> {
    return this.dispatch.tracking(user.id, id);
  }
}
