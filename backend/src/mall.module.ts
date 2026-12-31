import { Module } from '@nestjs/common';
import { AdminController } from './admin/admin.controller.js';
import { ProductImagesController } from './admin/product-images.controller.js';
import { ProductMediaController } from './admin/product-media.controller.js';
import { StoreImagesController } from './admin/store-images.controller.js';
import { BasketController } from './basket/basket.controller.js';
import { CatalogueController } from './catalogue/catalogue.controller.js';
import { AppConfig } from './config/app-config.service.js';
import { OrdersController } from './orders/orders.controller.js';
import { OrdersService } from './orders/orders.service.js';
import { FakeGateway } from './payments/fake.gateway.js';
import { PAYMENT_GATEWAY } from './payments/gateway.js';
import { ItecPayGateway } from './payments/itecpay.gateway.js';
import { PaymentsCallbackController } from './payments/payments-callback.controller.js';
import { PaymentsService } from './payments/payments.service.js';
import { StorageModule } from './storage/storage.module.js';
import {
  AdminWebOrdersController,
  WebOrdersController,
} from './web-orders/web-orders.controller.js';
import { WebOrdersService } from './web-orders/web-orders.service.js';

/** The Mall: catalogue, basket, orders, website orders and payments, plus their admin side. */
@Module({
  imports: [StorageModule],
  controllers: [
    CatalogueController,
    BasketController,
    OrdersController,
    PaymentsCallbackController,
    AdminController,
    ProductImagesController,
    ProductMediaController,
    StoreImagesController,
    WebOrdersController,
    AdminWebOrdersController,
  ],
  providers: [
    OrdersService,
    PaymentsService,
    WebOrdersService,
    {
      provide: PAYMENT_GATEWAY,
      inject: [AppConfig],
      useFactory: (config: AppConfig) =>
        config.get('PAYMENT_PROVIDER') === 'itecpay'
          ? new ItecPayGateway(config)
          : new FakeGateway(),
    },
  ],
})
export class MallModule {}
