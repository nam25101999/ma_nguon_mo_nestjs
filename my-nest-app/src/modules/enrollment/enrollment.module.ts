// src/enrollment/enrollment.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { EnrollmentController } from './enrollment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Enrollment } from './enrollment.entity';
import { CourseModule } from '../course/course.module';
import { UserModule } from '../user/user.module';
import { ProgressModule } from '../progress/progress.module';
import { ReviewModule } from '../review/review.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Enrollment]),
    forwardRef(() => CourseModule),
    forwardRef(() => UserModule),
    forwardRef(() => ProgressModule),
    forwardRef(() => ReviewModule)
  ],
  controllers: [EnrollmentController],
  providers: [EnrollmentService],
  exports: [EnrollmentService], // Xuất
})
export class EnrollmentModule {}