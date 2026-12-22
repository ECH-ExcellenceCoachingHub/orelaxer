import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { AppConfig } from './config/app-config.service.js';
import { buildOpenApi, configureApp } from './setup.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(AppConfig);

  // Behind one reverse proxy in production, so rate limits see the client IP.
  if (config.isProduction) app.set('trust proxy', 1);

  configureApp(app);

  const docs = config.get('API_DOCS') ?? !config.isProduction;
  if (docs) SwaggerModule.setup('docs', app, buildOpenApi(app));

  const port = config.get('PORT');
  await app.listen(port);
  Logger.log(
    `API on http://localhost:${port}${docs ? ` (docs at /docs)` : ''}`,
    'Bootstrap',
  );
}

void bootstrap();
