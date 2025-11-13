// src/progress/progress.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { ProgressController } from './progress.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Progress } from './progress.entity';
import { LessonModule } from '../lesson/lesson.module';
import { EnrollmentModule } from '../enrollment/enrollment.module';
import { CourseModule } from '../course/course.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Progress]),
    forwardRef(() => LessonModule),
    forwardRef(() => EnrollmentModule),
    forwardRef(() => CourseModule),
  ],
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}