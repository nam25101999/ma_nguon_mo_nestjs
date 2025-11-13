// src/lesson/dto/quiz-question.dto.ts
import { Type } from 'class-transformer';
import { IsString, IsNotEmpty, IsArray, ArrayMinSize, ValidateNested } from 'class-validator';

export class QuizQuestionDto {
  @IsString()
  @IsNotEmpty()
  question: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(2) // Phải có ít nhất 2 lựa chọn
  options: string[];

  @IsString()
  @IsNotEmpty()
  // Lưu ý: Bạn nên thêm logic ở service để đảm bảo
  // correctAnswer thực sự nằm trong mảng options
  correctAnswer: string;
}