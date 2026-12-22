import {
  Body,
  Controller,
  Get,
  Injectable,
  BadRequestException,
  Patch,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { Public, Roles } from '../auth/decorators.js';
import { normalizeRwandaPhone } from '../common/phone.js';
import type { AppSettings } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

/** Reads and writes the single settings row (ADM-053). */
@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** The migration inserts row 1; the upsert only matters on an emptied database. */
  get(): Promise<AppSettings> {
    return this.prisma.appSettings.upsert({
      where: { id: 1 },
      create: { id: 1 },
      update: {},
    });
  }

  async update(dto: UpdateSettingsDto): Promise<AppSettings> {
    await this.get();
    const data = { ...dto };
    for (const key of ['supportPhone', 'supportWhatsapp'] as const) {
      const value = dto[key];
      if (value === undefined || value === null) continue;
      const phone = normalizeRwandaPhone(value);
      if (!phone)
        throw new BadRequestException('Enter a Rwandan mobile number.');
      data[key] = phone;
    }
    return this.prisma.appSettings.update({ where: { id: 1 }, data });
  }
}

export class PublicSettingsDto {
  @ApiProperty() weeklyBasketsEnabled!: boolean;
  @ApiProperty({
    description:
      'Hours before a delivery day starts (Kigali time) when its items lock and its order is created.',
  })
  recurringCutoffHours!: number;
  @ApiProperty({ type: String, nullable: true }) supportPhone!: string | null;
  @ApiProperty({ type: String, nullable: true })
  supportWhatsapp!: string | null;
  @ApiProperty({ type: String, nullable: true }) supportEmail!: string | null;
}

export class AdminSettingsDto extends PublicSettingsDto {
  @ApiProperty({
    description:
      'Hours before the edit deadline that the review reminder SMS goes. 0 sends none.',
  })
  reminderHours!: number;
  @ApiProperty() updatedAt!: Date;
}

export class UpdateSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  weeklyBasketsEnabled?: boolean;

  @ApiPropertyOptional({ minimum: 1, maximum: 336 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(336)
  recurringCutoffHours?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 168 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(168)
  reminderHours?: number;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @Length(9, 20)
  supportPhone?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @Length(9, 20)
  supportWhatsapp?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsEmail()
  supportEmail?: string | null;
}

function toPublic(s: AppSettings): PublicSettingsDto {
  return {
    weeklyBasketsEnabled: s.weeklyBasketsEnabled,
    recurringCutoffHours: s.recurringCutoffHours,
    supportPhone: s.supportPhone,
    supportWhatsapp: s.supportWhatsapp,
    supportEmail: s.supportEmail,
  };
}

function toAdmin(s: AppSettings): AdminSettingsDto {
  return {
    ...toPublic(s),
    reminderHours: s.reminderHours,
    updatedAt: s.updatedAt,
  };
}

@ApiTags('settings')
@Controller()
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  /** What every client needs to know: feature switches, deadlines, contacts. */
  @Public()
  @Get('settings')
  @ApiOkResponse({ type: PublicSettingsDto })
  async get(): Promise<PublicSettingsDto> {
    return toPublic(await this.settings.get());
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('admin/settings')
  @ApiOkResponse({ type: AdminSettingsDto })
  async adminGet(): Promise<AdminSettingsDto> {
    return toAdmin(await this.settings.get());
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch('admin/settings')
  @ApiOkResponse({ type: AdminSettingsDto })
  async update(@Body() dto: UpdateSettingsDto): Promise<AdminSettingsDto> {
    return toAdmin(await this.settings.update(dto));
  }
}
