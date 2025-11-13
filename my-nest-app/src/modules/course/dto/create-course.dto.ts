// src/course/dto/create-course.dto.ts
import { IsNotEmpty, IsString, IsOptional, IsUrl, IsNumber, Min } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  @IsUrl()
  videoUrl?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number = 0;
  // Chúng ta sẽ không nhận instructorId từ body
  // mà sẽ lấy từ req.user (người đã đăng nhập)
}