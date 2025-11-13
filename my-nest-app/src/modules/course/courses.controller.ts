// src/course/course.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { CourseService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { ObjectId } from 'mongodb';

@Controller('courses')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  /**
   * POST /courses
   * Tạo khóa học mới (Chỉ Admin, Instructor)
   */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor)
  create(@Body() createCourseDto: CreateCourseDto, @Request() req) {
    const instructorId: ObjectId = req.user._id; // Lấy ID từ user đã auth
    return this.courseService.create(createCourseDto, instructorId);
  }

  /**
   * GET /courses
   * Lấy tất cả khóa học (Public)
   */
  @Get()
  findAll() {
    return this.courseService.findAll();
  }

  /**
   * GET /courses/:id
   * Lấy 1 khóa học (Public)
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.courseService.findOne(id);
  }

  /**
   * PATCH /courses/:id
   * Cập nhật khóa học (Chỉ Admin hoặc Instructor sở hữu)
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor) // Lọc ban đầu: phải là Admin hoặc Instructor
  update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @Request() req,
  ) {
    const { _id: userId, role } = req.user;
    // Service sẽ kiểm tra quyền sở hữu (ownership)
    return this.courseService.update(id, updateCourseDto, userId, role);
  }

  /**
   * DELETE /courses/:id
   * Xóa khóa học (Chỉ Admin hoặc Instructor sở hữu)
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor) // Lọc ban đầu: phải là Admin hoặc Instructor
  remove(@Param('id') id: string, @Request() req) {
    const { _id: userId, role } = req.user;
    // Service sẽ kiểm tra quyền sở hữu (ownership)
    return this.courseService.remove(id, userId, role);
  }
}