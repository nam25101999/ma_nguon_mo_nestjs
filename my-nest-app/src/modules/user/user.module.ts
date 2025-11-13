// src/user/user.module.ts
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { forwardRef } from '@nestjs/common';
import { ReviewModule } from '../review/review.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]), // Đăng ký User entity với TypeORM
    forwardRef(() => ReviewModule)
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService], // Xuất UserService để AuthModule có thể sử dụng
})
export class UserModule {}