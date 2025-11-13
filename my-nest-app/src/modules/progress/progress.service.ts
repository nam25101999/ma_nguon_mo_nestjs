// src/progress/progress.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Progress } from './progress.entity';
import { ObjectId } from 'mongodb';
import { User } from '../user/user.entity';
import { Role } from '../../common/enums/role.enum';
import { LessonService } from '../lesson/lesson.service';
import { EnrollmentService } from '../enrollment/enrollment.service';
import { MarkCompleteDto } from './dto/mark-complete.dto';
import { CourseService } from '../course/courses.service';

@Injectable()
export class ProgressService {
  constructor(
    @InjectRepository(Progress)
    private readonly progressRepository: Repository<Progress>,

    // Dùng để check lesson tồn tại và lấy courseId
    @Inject(forwardRef(() => LessonService))
    private readonly lessonService: LessonService,
    
    // Dùng để check enrollment
    @Inject(forwardRef(() => EnrollmentService))
    private readonly enrollmentService: EnrollmentService,
    
    // Dùng để lấy tổng số bài học
    @Inject(forwardRef(() => CourseService))
    private readonly courseService: CourseService,
  ) {}

  /**
   * Helper: Kiểm tra enrollment và tìm/tạo bản ghi progress
   */
  private async getOrCreateProgress(lessonId: string, user: User): Promise<Progress> {
    // 1. Chỉ Student mới có progress
    if (user.role !== Role.Student) {
      throw new ForbiddenException('Only students can have progress');
    }
    
    // 2. Lấy thông tin bài học
    const lesson = await this.lessonService.findOne(lessonId);
    
    // 3. Kiểm tra xem student đã enroll khóa học này chưa
    const isEnrolled = await this.enrollmentService.checkEnrollmentStatus(user._id, lesson.courseId);
    if (!isEnrolled) {
      throw new ForbiddenException('You must be enrolled in this course to make progress');
    }

    // 4. Tìm bản ghi progress (Upsert)
    let progress = await this.progressRepository.findOne({
      where: {
        userId: user._id,
        lessonId: lesson._id,
      },
    });

    // Nếu chưa có, tạo mới
    if (!progress) {
      progress = this.progressRepository.create({
        userId: user._id,
        lessonId: lesson._id,
        courseId: lesson.courseId,
        completed: false, // Mặc định
      });
    }

    return progress;
  }

  /**
   * Đánh dấu hoàn thành (POST /lessons/:lessonId/complete)
   */
  async markAsComplete(lessonId: string, user: User, dto: MarkCompleteDto): Promise<Progress> {
    const progress = await this.getOrCreateProgress(lessonId, user);
    progress.completed = dto.completed;
    return this.progressRepository.save(progress);
  }

  /**
   * Cập nhật điểm Quiz (Dùng nội bộ bởi LessonService)
   */
  async updateQuizScore(lessonId: string, user: User, score: number): Promise<Progress> {
    const progress = await this.getOrCreateProgress(lessonId, user);
    progress.quizScore = score;
    // Thường thì làm quiz xong cũng đồng nghĩa là "completed"
    progress.completed = true; 
    return this.progressRepository.save(progress);
  }

  /**
   * Lấy tiến độ của tôi cho 1 khóa học (GET /courses/:courseId/my-progress)
   */
  async getMyProgressForCourse(courseId: string, user: User): Promise<any> {
    if (user.role !== Role.Student) {
      throw new ForbiddenException('Only students can view their progress');
    }
    
    if (!ObjectId.isValid(courseId)) {
        throw new BadRequestException('Invalid course ID');
    }
    
    // Lấy tổng số bài học trong khóa
    const totalLessons = await this.lessonService.countLessonsInCourse(new ObjectId(courseId));
    if (totalLessons === 0) {
        return {
            progress: [],
            summary: {
                totalLessons: 0,
                completedLessons: 0,
                percentage: 0
            }
        };
    }

    // Lấy tất cả progress của user trong khóa đó
    const progress = await this.progressRepository.find({
      where: {
        userId: user._id,
        courseId: new ObjectId(courseId),
      },
    });
    
    // Tính toán
    const completedLessons = progress.filter(p => p.completed).length;
    const percentage = (completedLessons / totalLessons) * 100;

    return {
      progress, // Danh sách chi tiết
      summary: {
        totalLessons,
        completedLessons,
        percentage: Math.round(percentage)
      }
    };
  }
  
  /**
   * (MỚI) Xóa tất cả progress khi user bị xóa/hủy đăng ký
   */
  async removeAllByCourse(userId: ObjectId, courseId: ObjectId): Promise<void> {
    await this.progressRepository.delete({ userId, courseId });
  }

  /**
   * (MỚI) Xóa tất cả progress khi bài học bị xóa
   */
  async removeAllByLesson(lessonId: ObjectId): Promise<void> {
    await this.progressRepository.delete({ lessonId });
  }
}