// src/course/course.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { CourseService } from './courses.service';
import { CourseController } from './courses.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './course.entity';
import { LessonModule } from '../lesson/lesson.module';
import { EnrollmentModule } from '../enrollment/enrollment.module';
import { ProgressModule } from '../progress/progress.module';
import { ReviewModule } from '../review/review.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([Course]),
    forwardRef(() => LessonModule),       // Forward ref để tránh circular dependency
    forwardRef(() => EnrollmentModule),
    forwardRef(() => ProgressModule),
    forwardRef(() => ReviewModule)
  ],
  controllers: [CourseController],
  providers: [CourseService],
  exports: [CourseService],
})
export class CourseModule {}
