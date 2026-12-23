import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

/** A website photo replaced in the admin. Null text keeps the website's own. */
export class SitePhotoDto {
  @ApiProperty({ example: 'kivu-golden-canoe' }) key!: string;
  @ApiProperty() imageUrl!: string;
  @ApiProperty() width!: number;
  @ApiProperty() height!: number;
  @ApiProperty({ type: String, nullable: true }) alt!: string | null;
  @ApiProperty({ type: String, nullable: true }) caption!: string | null;
  @ApiProperty({ type: String, nullable: true }) credit!: string | null;
  @ApiProperty() updatedAt!: Date;
}

/**
 * Text sent with (or without) a new photo. An empty value clears the
 * replacement text, so the website's own shows again.
 */
export class SitePhotoTextDto {
  @ApiPropertyOptional({
    description: 'Describes the photo for screen readers.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  alt?: string;

  @ApiPropertyOptional({ description: 'Shown beside the photo.' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  caption?: string;

  @ApiPropertyOptional({
    description: 'Who took it, and the licence if any.',
    example: 'Jane Doe, CC BY 4.0',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  credit?: string;
}
