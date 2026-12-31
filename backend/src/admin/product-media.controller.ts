import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  HttpCode,
  Inject,
  Logger,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { randomUUID } from 'node:crypto';
import { Roles } from '../auth/decorators.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MAX_IMAGE_BYTES } from '../storage/image-type.js';
import { OBJECT_STORE, type ObjectStore } from '../storage/object-store.js';
import {
  removeStored,
  requirePhoto,
  requireStore,
  type Upload,
} from '../storage/uploads.js';
import { MEDIA } from './admin.controller.js';
import { AdminMediaDto } from './admin.dto.js';

/** Photos after the main one. Ten is plenty to show a product from every side. */
export const MAX_GALLERY_PHOTOS = 10;
/** One short video per product. 150 MB is about 2 minutes of phone video. */
export const MAX_VIDEO_BYTES = 150 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 120;
/** How long the browser has to start the upload. */
const UPLOAD_LINK_SECONDS = 15 * 60;

export class VideoUploadRequestDto {
  @ApiProperty({
    enum: ['video/mp4'],
    description: 'MP4 plays on every phone.',
  })
  @IsIn(['video/mp4'], { message: 'Use an MP4 video.' })
  contentType!: 'video/mp4';
  @ApiProperty({ description: 'File size in bytes.' })
  @IsInt()
  @Min(1)
  @Max(MAX_VIDEO_BYTES, {
    message: 'The video is over 150 MB. Use a shorter or smaller video.',
  })
  bytes!: number;
}

export class VideoUploadDto {
  @ApiProperty({
    description: 'PUT the file here, with the same Content-Type.',
  })
  uploadUrl!: string;
  @ApiProperty() key!: string;
  @ApiProperty() contentType!: string;
}

export class AddVideoDto {
  @ApiProperty({ description: 'The key from the upload link.' })
  @IsString()
  @Matches(/^products\/[0-9a-f-]{36}\/videos\/[0-9a-f-]{36}\.mp4$/)
  key!: string;
  @ApiProperty({
    description: 'Length in whole seconds, as the browser read it.',
  })
  @IsInt()
  @Min(1)
  @Max(MAX_VIDEO_SECONDS, { message: 'Keep the video under 2 minutes.' })
  durationSec!: number;
}

export class MediaOrderDto {
  @ApiProperty({
    type: [String],
    description: 'Every media id, in the new order.',
  })
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(MAX_GALLERY_PHOTOS + 1)
  @IsUUID('all', { each: true })
  ids!: string[];
}

/**
 * A product's gallery: extra photos (through the API) and one video (straight
 * from the admin's browser to file storage, as videos are too big for the
 * website to pass on). Sizes share their main product's gallery.
 */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin/products/:id/media')
export class ProductMediaController {
  private readonly logger = new Logger('ProductMedia');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
  ) {}

  @Post('photos')
  @HttpCode(200)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @ApiOkResponse({ type: [AdminMediaDto] })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    }),
  )
  async addPhoto(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Upload | undefined,
  ): Promise<AdminMediaDto[]> {
    const store = requireStore(this.store);
    const type = requirePhoto(file);
    const media = await this.mainProductMedia(id);
    if (media.filter((m) => m.kind === 'image').length >= MAX_GALLERY_PHOTOS) {
      throw new ConflictException(
        `A product can have ${MAX_GALLERY_PHOTOS} extra photos. Remove one first.`,
      );
    }
    const key = `products/${id}/gallery/${randomUUID()}.${type.ext}`;
    await store.put(key, file!.buffer, type.contentType);
    await this.prisma.productMedia.create({
      data: {
        productId: id,
        kind: 'image',
        url: store.publicUrl(key),
        bytes: file!.size,
        sortOrder: nextSort(media),
      },
    });
    return this.list(id);
  }

  /** Step 1 of a video: a link the browser uploads the file to. */
  @Post('video-upload')
  @HttpCode(200)
  @ApiOkResponse({ type: VideoUploadDto })
  async videoUpload(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VideoUploadRequestDto,
  ): Promise<VideoUploadDto> {
    const store = requireStore(this.store);
    const media = await this.mainProductMedia(id);
    if (media.some((m) => m.kind === 'video')) {
      throw new ConflictException(
        'This product already has a video. Remove it before adding another.',
      );
    }
    const key = `products/${id}/videos/${randomUUID()}.mp4`;
    const uploadUrl = await store.uploadUrl(
      key,
      dto.contentType,
      UPLOAD_LINK_SECONDS,
    );
    return { uploadUrl, key, contentType: dto.contentType };
  }

  /** Step 2 of a video: once the browser's upload finished, add it to the gallery. */
  @Post('videos')
  @HttpCode(200)
  @ApiOkResponse({ type: [AdminMediaDto] })
  async addVideo(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddVideoDto,
  ): Promise<AdminMediaDto[]> {
    const store = requireStore(this.store);
    if (!dto.key.startsWith(`products/${id}/videos/`)) {
      throw new BadRequestException('That upload belongs to another product.');
    }
    const media = await this.mainProductMedia(id);
    if (media.some((m) => m.kind === 'video')) {
      throw new ConflictException('This product already has a video.');
    }
    const bytes = await store.size(dto.key);
    if (bytes === null) {
      throw new BadRequestException(
        "The video didn't arrive in storage. Try the upload again.",
      );
    }
    if (bytes > MAX_VIDEO_BYTES) {
      await store.delete(dto.key).catch(() => undefined);
      throw new BadRequestException('The video is over 150 MB.');
    }
    await this.prisma.productMedia.create({
      data: {
        productId: id,
        kind: 'video',
        url: store.publicUrl(dto.key),
        durationSec: dto.durationSec,
        bytes,
        sortOrder: nextSort(media),
      },
    });
    return this.list(id);
  }

  @Put('order')
  @ApiOkResponse({ type: [AdminMediaDto] })
  async reorder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MediaOrderDto,
  ): Promise<AdminMediaDto[]> {
    const media = await this.mainProductMedia(id);
    const have = new Set(media.map((m) => m.id));
    if (dto.ids.length !== have.size || dto.ids.some((m) => !have.has(m))) {
      throw new BadRequestException(
        'Send every photo and video of this product, once.',
      );
    }
    await this.prisma.$transaction(
      dto.ids.map((mediaId, i) =>
        this.prisma.productMedia.update({
          where: { id: mediaId },
          data: { sortOrder: i },
        }),
      ),
    );
    return this.list(id);
  }

  @Delete(':mediaId')
  @ApiOkResponse({ type: [AdminMediaDto] })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ): Promise<AdminMediaDto[]> {
    const found = await this.prisma.productMedia.findFirst({
      where: { id: mediaId, productId: id },
      select: { url: true },
    });
    if (!found)
      throw new NotFoundException('That photo or video is already gone.');
    await this.prisma.productMedia.delete({ where: { id: mediaId } });
    await removeStored(this.store, found.url, this.logger);
    return this.list(id);
  }

  /** The gallery of a main product; 404 for no product, 400 for a size. */
  private async mainProductMedia(id: string) {
    const p = await this.prisma.product.findUnique({
      where: { id },
      select: { parentId: true, media: { select: MEDIA } },
    });
    if (!p) throw new NotFoundException('That product does not exist.');
    if (p.parentId) {
      throw new BadRequestException(
        "A size shows its main product's photos. Add them to the main product.",
      );
    }
    return p.media;
  }

  private list(productId: string): Promise<AdminMediaDto[]> {
    return this.prisma.productMedia.findMany({
      where: { productId },
      select: MEDIA,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }
}

function nextSort(media: { sortOrder: number }[]): number {
  return media.reduce((max, m) => Math.max(max, m.sortOrder + 1), 0);
}
