import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { DevicePlatform } from '../generated/prisma/enums.js';

export class RegisterDeviceDto {
  @ApiProperty({ description: 'The FCM registration token.' })
  @IsString()
  @Length(20, 4096)
  token!: string;
  @ApiProperty({ enum: DevicePlatform })
  @IsEnum(DevicePlatform)
  platform!: DevicePlatform;
  @ApiProperty({ enum: ['en', 'rw'] }) @IsIn(['en', 'rw']) language!:
    'en' | 'rw';
  @ApiPropertyOptional({ description: 'Order update pushes. Default on.' })
  @IsOptional()
  @IsBoolean()
  orderUpdates?: boolean;
}

export class InboxItemDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ['new_product', 'order'] }) kind!:
    'new_product' | 'order';
  @ApiProperty() title!: string;
  @ApiProperty() body!: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl!: string | null;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Opens this product; null when it is no longer on sale.',
  })
  productSlug!: string | null;
  @ApiProperty({ type: String, nullable: true }) orderId!: string | null;
  @ApiProperty() createdAt!: Date;
}

export class AnnounceDto {
  @ApiProperty({ example: 'New at Smart Market: Hass avocados' })
  @IsString()
  @Length(3, 65)
  title!: string;
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Kinyarwanda. Empty: English.',
  })
  @IsOptional()
  @IsString()
  @Length(0, 65)
  titleRw?: string | null;
  @ApiProperty() @IsString() @Length(3, 180) body!: string;
  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 180)
  bodyRw?: string | null;
  @ApiPropertyOptional({
    description:
      'Send even though another announcement went out recently, or this product was announced before.',
  })
  @IsOptional()
  @IsBoolean()
  confirmRepeat?: boolean;
}

export class AnnouncementStatusDto {
  @ApiProperty() suggestedTitle!: string;
  @ApiProperty() suggestedBody!: string;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'The product photo the notification shows.',
  })
  imageUrl!: string | null;
  @ApiProperty({
    description: 'Hidden or out-of-stock products cannot be announced.',
  })
  canAnnounce!: boolean;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Why not, when canAnnounce is false.',
  })
  blockedReason!: string | null;
  @ApiProperty({ description: '21:00 to 08:00 in Kigali: sending waits.' })
  quietHours!: boolean;
  @ApiProperty({
    type: String,
    nullable: true,
    enum: ['same_product', 'recent'],
  })
  warning!: 'same_product' | 'recent' | null;
  @ApiProperty({ type: Date, nullable: true }) lastAnnouncementAt!: Date | null;
  @ApiProperty({ type: Date, nullable: true }) productAnnouncedAt!: Date | null;
}

export class AnnouncementDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() body!: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl!: string | null;
  @ApiProperty({ type: String, nullable: true }) productId!: string | null;
  @ApiProperty({ type: String, nullable: true }) productName!: string | null;
  @ApiProperty({ type: String, nullable: true }) sentBy!: string | null;
  @ApiProperty() createdAt!: Date;
}
