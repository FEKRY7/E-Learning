import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // 🔵 Stripe webhook (RAW BODY)
  app.use(
    '/payments/stripe/webhook',
    bodyParser.raw({ type: 'application/json' }),
  );

  await app.listen(5000);
}
bootstrap();

// npm run start:dev
// next is use Queue and API (API Versioning
// Push Notification // Done
// وشوف:
// مفيش error
// Webhook يوصل
