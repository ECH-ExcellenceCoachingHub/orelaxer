import { Module } from '@nestjs/common';
import { AdminController } from './admin/admin.controller.js';
import { ProductImagesController } from './admin/product-images.controller.js';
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
import { objectStoreProvider } from './storage/object-store.js';

/** The Mall: catalogue, basket, orders and payments, plus their admin side. */
@Module({
  controllers: [
    CatalogueController,
    BasketController,
    OrdersController,
    PaymentsCallbackController,
    AdminController,
    ProductImagesController,
  ],
  providers: [
    OrdersService,
    PaymentsService,
    objectStoreProvider,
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
