// src/review/review.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/user.entity';

@Controller()
// Dùng ClassSerializerInterceptor để loại bỏ các trường nhạy cảm
// của User khi populate
@UseInterceptors(ClassSerializerInterceptor)
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  /**
   * POST /courses/:courseId/reviews
   * Tạo review mới (Chỉ Student)
   */
  @Post('courses/:courseId/reviews')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Student)
  create(
    @Param('courseId') courseId: string,
    @Body() createReviewDto: CreateReviewDto,
    @Request() req,
  ) {
    return this.reviewService.create(courseId, req.user as User, createReviewDto);
  }

  /**
   * GET /courses/:courseId/reviews
   * Lấy tất cả review của khóa học (Public)
   */
  @Get('courses/:courseId/reviews')
  findByCourse(@Param('courseId') courseId: string) {
    return this.reviewService.findByCourse(courseId);
  }

  /**
   * PATCH /reviews/:id
   * Cập nhật review (Chỉ Student sở hữu)
   */
  @Patch('reviews/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Student)
  update(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Request() req,
  ) {
    return this.reviewService.update(id, req.user as User, updateReviewDto);
  }

  /**
   * DELETE /reviews/:id
   * Xóa review (Student sở hữu hoặc Admin)
   */
  @Delete('reviews/:id')
  @UseGuards(JwtAuthGuard) // Chỉ cần đăng nhập
  remove(@Param('id') id: string, @Request() req) {
    // Service sẽ check quyền (Student owner hoặc Admin)
    return this.reviewService.remove(id, req.user as User);
  }
}