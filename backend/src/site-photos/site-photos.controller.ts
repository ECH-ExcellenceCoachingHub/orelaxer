import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Logger,
  NotFoundException,
  Param,
  Post,
  ServiceUnavailableException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { Public, Roles } from '../auth/decorators.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  MAX_IMAGE_BYTES,
  imageSize,
  sniffImage,
} from '../storage/image-type.js';
import { OBJECT_STORE, type ObjectStore } from '../storage/object-store.js';
import { SitePhotoDto, SitePhotoTextDto } from './site-photos.dto.js';

/** What multer hands over for one in-memory upload. */
type Upload = { buffer: Buffer; size: number };

/** The website's photo names: lowercase words joined by hyphens. */
const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function checkKey(key: string): string {
  if (key.length > 60 || !KEY.test(key)) {
    throw new BadRequestException('That is not a website photo name.');
  }
  return key;
}

/** Empty text means "use the website's own". */
const orNull = (v: string | undefined) => {
  const t = v?.trim();
  return t ? t : null;
};

/** Website photos replaced in the admin, for the website to show. */
@ApiTags('site')
@Public()
@Controller('site-photos')
export class SitePhotosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ type: [SitePhotoDto] })
  list(): Promise<SitePhotoDto[]> {
    return this.prisma.sitePhoto.findMany({ orderBy: { key: 'asc' } });
  }
}

/**
 * Replace a website photo, change its caption, alt text or credit, or put
 * the website's own photo back. Files live in S3 behind CloudFront.
 */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin/site-photos/:key')
export class AdminSitePhotosController {
  private readonly logger = new Logger('SitePhotos');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
  ) {}

  /** A new photo (optional once one is set) and its text. */
  @Post()
  @HttpCode(200)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        alt: { type: 'string' },
        caption: { type: 'string' },
        credit: { type: 'string' },
      },
    },
  })
  @ApiOkResponse({ type: SitePhotoDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    }),
  )
  async save(
    @Param('key') rawKey: string,
    @Body() dto: SitePhotoTextDto,
    @UploadedFile() file: Upload | undefined,
  ): Promise<SitePhotoDto> {
    const key = checkKey(rawKey);
    const text = {
      alt: orNull(dto.alt),
      caption: orNull(dto.caption),
      credit: orNull(dto.credit),
    };
    const current = await this.prisma.sitePhoto.findUnique({ where: { key } });

    if (!file?.buffer?.length) {
      if (!current) {
        throw new BadRequestException('Choose a photo to upload.');
      }
      return this.prisma.sitePhoto.update({ where: { key }, data: text });
    }

    const store = this.requireStore();
    const type = sniffImage(file.buffer);
    if (!type) throw new BadRequestException('Use a JPEG, PNG or WebP photo.');
    const size = imageSize(file.buffer, type);
    if (!size) {
      throw new BadRequestException(
        "That photo's size can't be read. Save it again as JPEG and retry.",
      );
    }
    const objectKey = `site-photos/${key}/${randomUUID()}.${type.ext}`;
    await store.put(objectKey, file.buffer, type.contentType);
    const data = { imageUrl: store.publicUrl(objectKey), ...size, ...text };
    const saved = await this.prisma.sitePhoto.upsert({
      where: { key },
      create: { key, ...data },
      update: data,
    });
    if (current) await this.removeFile(current.imageUrl);
    return saved;
  }

  /** Puts the website's own photo back. */
  @Delete()
  @HttpCode(204)
  async restore(@Param('key') rawKey: string): Promise<void> {
    const key = checkKey(rawKey);
    const current = await this.prisma.sitePhoto.findUnique({ where: { key } });
    if (!current) throw new NotFoundException('That photo is not replaced.');
    await this.prisma.sitePhoto.delete({ where: { key } });
    await this.removeFile(current.imageUrl);
  }

  private requireStore(): ObjectStore {
    if (!this.store) {
      throw new ServiceUnavailableException(
        "Photo uploads aren't set up: the file storage settings are missing.",
      );
    }
    return this.store;
  }

  /** Deletes a photo we stored; other URLs are left alone. */
  private async removeFile(url: string) {
    const objectKey = this.store?.keyOf(url);
    if (!objectKey || !this.store) return;
    await this.store.delete(objectKey).catch((e: unknown) => {
      // The change is already live; a leftover file only costs storage.
      this.logger.warn(`Could not delete ${objectKey}: ${String(e)}`);
    });
  }
}
