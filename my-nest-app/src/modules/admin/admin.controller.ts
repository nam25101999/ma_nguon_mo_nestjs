// src/admin/admin.controller.ts
import { Controller, Get, Patch, Param, Body, UseGuards, ClassSerializerInterceptor, UseInterceptors } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { UpdateRoleDto } from './dto/update-role.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard) // Bắt buộc đăng nhập
@Roles(Role.Admin) // Bắt buộc là Admin
@UseInterceptors(ClassSerializerInterceptor) // Ẩn password/token
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  /**
   * GET /admin/dashboard
   * Lấy thống kê toàn hệ thống
   */
  @Get('dashboard')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  /**
   * PATCH /admin/users/:id/role
   * Cập nhật vai trò (ví dụ: thăng cấp Student -> Instructor)
   */
  @Patch('users/:id/role')
  updateUserRole(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.adminService.updateUserRole(id, updateRoleDto.role);
  }
}