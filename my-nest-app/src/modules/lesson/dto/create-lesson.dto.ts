// src/lesson/dto/create-lesson.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsUrl, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { QuizQuestionDto } from './quiz-question.dto';

export class CreateLessonDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  content?: string; // Nội dung bài học (HTML/Text)

  @IsUrl()
  @IsOptional()
  videoUrl?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true }) // Validate từng phần tử trong mảng quiz
  @Type(() => QuizQuestionDto) // Báo cho class-transformer biết kiểu lồng
  quiz?: QuizQuestionDto[];
  
  // courseId sẽ được lấy từ URL (param), không lấy từ body
}