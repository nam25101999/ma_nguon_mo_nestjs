// src/progress/dto/mark-complete.dto.ts
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class MarkCompleteDto {
  @IsBoolean()
  @IsNotEmpty()
  completed: boolean;
}