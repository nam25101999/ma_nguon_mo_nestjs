// src/enrollment/enrollment.controller.ts
import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/user.entity';

@Controller()
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  /**
   * POST /courses/:courseId/enroll
   * Đăng ký khóa học (Chỉ Student)
   */
  @Post('courses/:courseId/enroll')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Student)
  enroll(@Param('courseId') courseId: string, @Request() req) {
    return this.enrollmentService.enroll(courseId, req.user as User);
  }

  /**
   * GET /enrollments/my-courses
   * Lấy các khóa học tôi đã đăng ký (Chỉ Student)
   */
  @Get('enrollments/my-courses')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Student)
  getMyEnrollments(@Request() req) {
    return this.enrollmentService.getMyEnrollments(req.user as User);
  }

  /**
   * GET /courses/:courseId/students
   * Lấy danh sách học viên (Chỉ Admin hoặc Instructor sở hữu)
   */
  @Get('courses/:courseId/students')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor)
  getStudentsInCourse(@Param('courseId') courseId: string, @Request() req) {
    return this.enrollmentService.getStudentsInCourse(courseId, req.user as User);
  }
}