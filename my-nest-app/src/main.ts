// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: 'http://localhost:3001', // port của Next.js
    credentials: true,               // cho phép gửi cookie/token
  });
  // Kích hoạt GlobalPipes để validate DTOs
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Tự động loại bỏ các thuộc tính không có trong DTO
    transform: true, // Tự động chuyển đổi- (payload sang DTO type
  }));
  
  await app.listen(3000);
}
bootstrap();