// src/config/typeorm.config.ts
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModuleAsyncOptions, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../modules/user/user.entity';
import { Course } from '../modules/course/course.entity';
import { Lesson } from '../modules/lesson/lesson.entity';
import { Enrollment } from '../modules/enrollment/enrollment.entity';
import { Progress } from '../modules/progress/progress.entity';
import { Review } from '../modules/review/review.entity';

export const typeOrmAsyncConfig: TypeOrmModuleAsyncOptions = {
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: async (configService: ConfigService): Promise<TypeOrmModuleOptions> => {
    const mongoUri = configService.get<string>('MONGO_URI');

    if (!mongoUri) {
      throw new Error('⚠️ MONGO_URI is not defined in .env file');
    }

    return {
      type: 'mongodb',
      url: mongoUri,
      entities: [User, Course, Lesson, Enrollment, Progress, Review],
      synchronize: true, // chỉ nên bật trong môi trường dev
      logging: true,
      autoLoadEntities: true,
    };
  },
};
