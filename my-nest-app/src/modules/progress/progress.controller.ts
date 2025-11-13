// src/progress/progress.controller.ts
import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { MarkCompleteDto } from './dto/mark-complete.dto';
import { User } from '../user/user.entity';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  /**
   * POST /lessons/:lessonId/complete
   * Đánh dấu hoàn thành (hoặc bỏ đánh dấu)
   */
  @Post('lessons/:lessonId/complete')
  @Roles(Role.Student)
  markAsComplete(
    @Param('lessonId') lessonId: string,
    @Body() markCompleteDto: MarkCompleteDto,
    @Request() req,
  ) {
    return this.progressService.markAsComplete(lessonId, req.user as User, markCompleteDto);
  }

  /**
   * GET /courses/:courseId/my-progress
   * Lấy tiến độ của tôi trong 1 khóa học
   */
  @Get('courses/:courseId/my-progress')
  @Roles(Role.Student)
  getMyProgressForCourse(
    @Param('courseId') courseId: string,
    @Request() req,
  ) {
    return this.progressService.getMyProgressForCourse(courseId, req.user as User);
  }
}