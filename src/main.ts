import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get('Reflector')));

  app.enableCors();

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('SaaS Subscription Manager API')
    .setDescription('API for managing SaaS subscriptions with pricing and discounts')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication endpoints')
    .addTag('plans', 'Pricing plans')
    .addTag('subscriptions', 'Subscription management')
    .addTag('payments', 'Payment operations')
    .addTag('promo-codes', 'Promo code management')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
  
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`Swagger UI available at: http://localhost:${process.env.PORT ?? 3000}/api/docs`);
}
bootstrap();
