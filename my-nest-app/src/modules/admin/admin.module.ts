// src/admin/admin.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { UserModule } from '../user/user.module';
import { CourseModule } from '../course/course.module';
import { EnrollmentModule } from '../enrollment/enrollment.module';

@Module({
  imports: [
    // Dùng forwardRef vì các module này có thể cần nhau
    forwardRef(() => UserModule),
    forwardRef(() => CourseModule),
    forwardRef(() => EnrollmentModule),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}