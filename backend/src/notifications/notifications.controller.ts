import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser, Public, Roles } from '../auth/decorators.js';
import { Lang, type Language } from '../common/language.js';
import {
  AnnounceDto,
  AnnouncementDto,
  AnnouncementStatusDto,
  InboxItemDto,
  RegisterDeviceDto,
} from './notifications.dto.js';
import { NotificationsService } from './notifications.service.js';

/**
 * The app registers its push token here: signed out at /devices, signed in at
 * /me/devices (so order updates reach the account). Registering signed out
 * again, after sign-out, unlinks the phone from the account.
 */
@ApiTags('notifications')
@Controller()
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Public()
  @Post('devices')
  @HttpCode(204)
  @ApiNoContentResponse()
  async registerSignedOut(@Body() dto: RegisterDeviceDto): Promise<void> {
    await this.notifications.registerDevice(dto, null);
  }

  @ApiBearerAuth()
  @Post('me/devices')
  @HttpCode(204)
  @ApiNoContentResponse()
  async register(
    @Body() dto: RegisterDeviceDto,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    await this.notifications.registerDevice(dto, user.id);
  }

  /** The inbox when signed out: announcements only. */
  @Public()
  @Get('notifications')
  @Header('Vary', 'Accept-Language')
  @ApiOkResponse({ type: [InboxItemDto] })
  announcements(@Lang() language: Language): Promise<InboxItemDto[]> {
    return this.notifications.inbox(null, language);
  }

  /** The inbox when signed in: announcements and this customer's order updates. */
  @ApiBearerAuth()
  @Get('me/notifications')
  @Header('Vary', 'Accept-Language')
  @ApiOkResponse({ type: [InboxItemDto] })
  inbox(
    @CurrentUser() user: AuthUser,
    @Lang() language: Language,
  ): Promise<InboxItemDto[]> {
    return this.notifications.inbox(user.id, language);
  }
}

/** The admin announces a product: a push with its photo to everyone who opted in. */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin')
export class AdminAnnouncementsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get('products/:id/announcement')
  @ApiOkResponse({ type: AnnouncementStatusDto })
  status(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AnnouncementStatusDto> {
    return this.notifications.announcementStatus(id);
  }

  @Post('products/:id/announcement')
  @HttpCode(200)
  @ApiOkResponse({ type: AnnouncementDto })
  announce(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AnnounceDto,
    @CurrentUser() admin: AuthUser,
  ): Promise<AnnouncementDto> {
    return this.notifications.announce(id, admin.id, dto);
  }

  @Get('announcements')
  @ApiOkResponse({ type: [AnnouncementDto] })
  history(): Promise<AnnouncementDto[]> {
    return this.notifications.announcements();
  }
}
