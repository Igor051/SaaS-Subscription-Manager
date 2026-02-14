import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuthGuard } from './auth/auth.guard';
import { Reflector } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Set up global authentication guard
  const reflector = app.get(Reflector);
  // app.useGlobalGuards(new AuthGuard(reflector));
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
