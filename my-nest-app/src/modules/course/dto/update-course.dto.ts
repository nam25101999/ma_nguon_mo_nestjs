// src/course/dto/update-course.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCourseDto } from './create-course.dto';

// UpdateCourseDto sẽ kế thừa tất cả các trường của CreateCourseDto
// nhưng tất cả đều là optional
export class UpdateCourseDto extends PartialType(CreateCourseDto) {}