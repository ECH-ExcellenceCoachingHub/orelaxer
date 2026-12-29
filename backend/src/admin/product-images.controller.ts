import {
  BadRequestException,
  Controller,
  Delete,
  HttpCode,
  Inject,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  Param,
  ParseUUIDPipe,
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
import { Roles } from '../auth/decorators.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MAX_IMAGE_BYTES, sniffImage } from '../storage/image-type.js';
import { OBJECT_STORE, type ObjectStore } from '../storage/object-store.js';
import { AdminProductDto } from './admin.dto.js';

/** What multer hands over for one in-memory upload. */
type Upload = { buffer: Buffer; size: number };

const PRODUCT = {
  id: true,
  slug: true,
  name: true,
  nameRw: true,
  description: true,
  descriptionRw: true,
  unit: true,
  unitRw: true,
  parentId: true,
  priceRwf: true,
  imageUrl: true,
  active: true,
  inStock: true,
  categoryId: true,
  supplierId: true,
  updatedAt: true,
} as const;

/** Product photos, stored in S3 and served through CloudFront. */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin/products/:id/image')
export class ProductImagesController implements OnApplicationBootstrap {
  private readonly logger = new Logger('ProductImages');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
  ) {}

  /** Says at startup if uploads would fail, without stopping the API. */
  onApplicationBootstrap(): void {
    void this.store
      ?.problem?.()
      .then((p) => p && this.logger.error(`Photo uploads will fail. ${p}`))
      .catch(() => undefined);
  }

  @Post()
  @HttpCode(200)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @ApiOkResponse({ type: AdminProductDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    }),
  )
  async upload(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Upload | undefined,
  ): Promise<AdminProductDto> {
    const store = this.requireStore();
    if (!file?.buffer?.length) {
      throw new BadRequestException('Choose a photo to upload.');
    }
    const type = sniffImage(file.buffer);
    if (!type) {
      throw new BadRequestException('Use a JPEG, PNG or WebP photo.');
    }
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { imageUrl: true },
    });
    if (!product) throw new NotFoundException('Product not found.');

    const key = `products/${id}/${randomUUID()}.${type.ext}`;
    await store.put(key, file.buffer, type.contentType);
    // Sizes show the main product's photo.
    const imageUrl = store.publicUrl(key);
    const [updated] = await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id },
        data: { imageUrl },
        select: PRODUCT,
      }),
      this.prisma.product.updateMany({
        where: { parentId: id },
        data: { imageUrl },
      }),
    ]);
    await this.removeOld(store, product.imageUrl);
    return updated;
  }

  @Delete()
  @ApiOkResponse({ type: AdminProductDto })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminProductDto> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { imageUrl: true },
    });
    if (!product) throw new NotFoundException('Product not found.');
    const [updated] = await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id },
        data: { imageUrl: null },
        select: PRODUCT,
      }),
      this.prisma.product.updateMany({
        where: { parentId: id },
        data: { imageUrl: null },
      }),
    ]);
    if (this.store) await this.removeOld(this.store, product.imageUrl);
    return updated;
  }

  private requireStore(): ObjectStore {
    if (!this.store) {
      throw new ServiceUnavailableException(
        "Photo uploads aren't set up: the file storage settings are missing.",
      );
    }
    return this.store;
  }

  /** Deletes a replaced photo we stored; other URLs are left alone. */
  private async removeOld(store: ObjectStore, url: string | null) {
    const key = url ? store.keyOf(url) : null;
    if (!key) return;
    await store.delete(key).catch((e: unknown) => {
      // The new photo is already live; a leftover file only costs storage.
      this.logger.warn(`Could not delete ${key}: ${String(e)}`);
    });
  }
}
