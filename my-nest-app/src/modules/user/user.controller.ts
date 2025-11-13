// src/user/user.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ClassSerializerInterceptor, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard) // Áp dụng cho toàn bộ controller
@UseInterceptors(ClassSerializerInterceptor) // Để @Exclude() trong entity hoạt động
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Roles(Role.Admin) // Chỉ Admin
  create(@Body() createUserDto: CreateUserDto) {
    // Password đã được hash bởi @BeforeInsert trong entity
    return this.userService.create(createUserDto);
  }

  @Get()
  @Roles(Role.Admin, Role.Instructor) // Admin và Instructor
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @Roles(Role.Admin, Role.Instructor) // Admin và Instructor
  findOne(@Param('id') id: string) {
    return this.userService.findOneById(id);
  }

  @Patch(':id')
  @Roles(Role.Admin) // Chỉ Admin
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(Role.Admin) // Chỉ Admin
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}