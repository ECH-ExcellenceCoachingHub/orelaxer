import {
  Controller,
  Delete,
  HttpCode,
  Inject,
  Logger,
  NotFoundException,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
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
import { AdminSupplierDto } from './admin.dto.js';

enum StoreImage {
  logo = 'logo',
  cover = 'cover',
}
const FIELD = { logo: 'logoUrl', cover: 'coverUrl' } as const;

/** A store's logo (square) and cover photo (wide), shown on its page in the app. */
@ApiTags('admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin/suppliers/:id/:image')
export class StoreImagesController {
  private readonly logger = new Logger('StoreImages');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
  ) {}

  @Post()
  @HttpCode(200)
  @ApiParam({ name: 'image', enum: StoreImage })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @ApiOkResponse({ type: AdminSupplierDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    }),
  )
  async upload(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('image', new ParseEnumPipe(StoreImage)) image: StoreImage,
    @UploadedFile() file: Upload | undefined,
  ): Promise<AdminSupplierDto> {
    const store = requireStore(this.store);
    const type = requirePhoto(file);
    const old = await this.current(id, image);
    const key = `stores/${id}/${image}-${randomUUID()}.${type.ext}`;
    await store.put(key, file!.buffer, type.contentType);
    const updated = await this.save(id, image, store.publicUrl(key));
    await removeStored(store, old, this.logger);
    return updated;
  }

  @Delete()
  @ApiParam({ name: 'image', enum: StoreImage })
  @ApiOkResponse({ type: AdminSupplierDto })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('image', new ParseEnumPipe(StoreImage)) image: StoreImage,
  ): Promise<AdminSupplierDto> {
    const old = await this.current(id, image);
    const updated = await this.save(id, image, null);
    await removeStored(this.store, old, this.logger);
    return updated;
  }

  private async current(id: string, image: StoreImage): Promise<string | null> {
    const s = await this.prisma.supplier.findUnique({
      where: { id },
      select: { logoUrl: true, coverUrl: true },
    });
    if (!s) throw new NotFoundException('That store does not exist.');
    return s[FIELD[image]];
  }

  private async save(
    id: string,
    image: StoreImage,
    url: string | null,
  ): Promise<AdminSupplierDto> {
    const { _count, ...s } = await this.prisma.supplier.update({
      where: { id },
      data: { [FIELD[image]]: url },
      select: {
        id: true,
        slug: true,
        name: true,
        phone: true,
        description: true,
        descriptionRw: true,
        area: true,
        logoUrl: true,
        coverUrl: true,
        active: true,
        _count: { select: { products: { where: { parentId: null } } } },
      },
    });
    return { ...s, productCount: _count.products };
  }
}
