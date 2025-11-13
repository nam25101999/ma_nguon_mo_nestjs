// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CourseModule } from './modules/course/course.module';
import { typeOrmAsyncConfig } from './config/typeorm.config';
import { LessonModule } from './modules/lesson/lesson.module';
import { EnrollmentModule } from './modules/enrollment/enrollment.module';
import { ProgressModule } from './modules/progress/progress.module';
import { ReviewModule } from './modules/review/review.module';
import { Admin } from 'typeorm';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    // ConfigModule.forRoot() - Tải file .env
    ConfigModule.forRoot({
      isGlobal: true, // Biến môi trường sẽ có sẵn toàn cục
    }),
    
    // TypeOrmModule.forRootAsync() - Kết nối với MongoDB
    TypeOrmModule.forRootAsync(typeOrmAsyncConfig),
    
    // Modules của ứng dụng
    AuthModule,
    UserModule,
    CourseModule,
    LessonModule,
    EnrollmentModule,
    ProgressModule,
    ReviewModule,
    AdminModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}