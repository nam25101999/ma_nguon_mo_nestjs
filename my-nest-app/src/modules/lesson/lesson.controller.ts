// src/lesson/lesson.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/user.entity';
import { SubmitQuizDto } from '../progress/dto/submit-quiz.dto';
import { ProgressService } from '../progress/progress.service';
import { forwardRef, Inject } from '@nestjs/common';

@Controller()
export class LessonController {
  constructor(
    private readonly lessonService: LessonService,

    @Inject(forwardRef(() => ProgressService)) // ← Inject ProgressService
    private readonly progressService: ProgressService,
  ) {}

  @Post('courses/:courseId/lessons')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor)
  create(
    @Param('courseId') courseId: string,
    @Body() createLessonDto: CreateLessonDto,
    @Request() req,
  ) {
    return this.lessonService.create(courseId, createLessonDto, req.user as User);
  }

  @Get('courses/:courseId/lessons')
  findAllByCourse(@Param('courseId') courseId: string) {
    return this.lessonService.findAllByCourse(courseId);
  }

  @Get('lessons/:id')
  findOne(@Param('id') id: string) {
    return this.lessonService.findOne(id);
  }

  @Patch('lessons/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor)
  update(
    @Param('id') id: string,
    @Body() updateLessonDto: UpdateLessonDto,
    @Request() req,
  ) {
    return this.lessonService.update(id, updateLessonDto, req.user as User);
  }

  @Delete('lessons/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Instructor)
  remove(@Param('id') id: string, @Request() req) {
    return this.lessonService.remove(id, req.user as User);
  }

  @Post('lessons/:id/submit-quiz')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Student)
  async submitQuiz(
    @Param('id') id: string,
    @Body() submitQuizDto: SubmitQuizDto,
    @Request() req,
  ) {
    const lesson = await this.lessonService.findOne(id);
    const user = req.user as User;

    if (!lesson.quiz) {
      throw new NotFoundException('Quiz not found for this lesson');
    }

    let correctCount = 0;
    const totalQuestions = lesson.quiz.length;

    submitQuizDto.answers.forEach(answer => {
        const question = lesson.quiz?.find(q => q.question === answer.question);
        if (question && question.correctAnswer === answer.answer) {
            correctCount++;
        }
    });


    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
    const finalScore = Math.round(score);

    await this.progressService.updateQuizScore(id, user, finalScore);

    return {
      message: 'Quiz submitted successfully',
      score: finalScore,
      correct: correctCount,
      total: totalQuestions,
    };
  }
}
