// src/lesson/lesson.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { LessonController } from './lesson.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lesson } from './lesson.entity';
import { CourseModule } from '../course/course.module'; // Import
import { ProgressModule } from '../progress/progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lesson]),
    // Dùng forwardRef để tránh lỗi phụ thuộc vòng
    forwardRef(() => CourseModule),
    forwardRef(() => ProgressModule),
  ],
  controllers: [LessonController],
  providers: [LessonService],
  exports: [LessonService], // Xuất nếu CourseService cần dùng
})
export class LessonModule {}