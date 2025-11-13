// src/lesson/lesson.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException, forwardRef, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './lesson.entity';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { ObjectId } from 'mongodb';
import { CourseService } from '../course/courses.service'; // Import CourseService
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/user.entity';
import { ProgressService } from '../progress/progress.service';

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
    
    // Inject CourseService để kiểm tra quyền sở hữu khóa học
    @Inject(forwardRef(() => CourseService))
    private readonly courseService: CourseService,

    @Inject(forwardRef(() => ProgressService))
    private readonly progressService: ProgressService,
  ) {}

  /**
   * Helper function: Kiểm tra xem user có phải Admin hoặc chủ khóa học không
   */
  private async checkCourseOwnership(courseId: string, user: User) {
    const course = await this.courseService.findOne(courseId); // service này đã check Not Found
    
    // Nếu không phải Admin và ID của instructor sở hữu khóa học
    // không khớp với ID của user
    if (user.role !== Role.Admin && course.instructorId.toHexString() !== user._id.toHexString()) {
      throw new ForbiddenException('You do not own this course');
    }
    return course; // Trả về khóa học để dùng lại
  }
  
  /**
   * Tạo bài học mới (phải thuộc 1 khóa học)
   */
  async removeAllByCourseId(courseId: ObjectId): Promise<void> {
    // Lấy ID các bài học sẽ bị xóa
    const lessons = await this.lessonRepository.find({ 
      where: { courseId }, 
      select: ['_id'] 
    });

    if (lessons.length > 0) {
      const lessonIds = lessons.map(l => l._id);
      // Xóa progress của các bài học đó
      const progressPromises = lessonIds.map(id => this.progressService.removeAllByLesson(id));
      await Promise.all(progressPromises);
    }
    
    // Xóa bài học
    await this.lessonRepository.delete({ courseId: courseId });
  }
  async create(courseId: string, createLessonDto: CreateLessonDto, user: User): Promise<Lesson> {
    // Kiểm tra user có quyền trên khóa học này không
    await this.checkCourseOwnership(courseId, user);
    
    if (!ObjectId.isValid(courseId)) {
        throw new BadRequestException('Invalid course ID format');
    }

    const lesson = this.lessonRepository.create({
      ...createLessonDto,
      courseId: new ObjectId(courseId),
    });
    
    return this.lessonRepository.save(lesson);
  }

  /**
   * Lấy tất cả bài học của 1 khóa học (Public)
   */
  async findAllByCourse(courseId: string): Promise<Lesson[]> {
    if (!ObjectId.isValid(courseId)) {
      throw new BadRequestException('Invalid course ID format');
    }
    
    return this.lessonRepository.find({
      where: { courseId: new ObjectId(courseId) },
      // Bạn có thể sắp xếp theo createdAt nếu muốn
    });
  }

  /**
   * Lấy 1 bài học (Public)
   */
  async findOne(id: string): Promise<Lesson> {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid lesson ID format');
    }
    const lesson = await this.lessonRepository.findOne({ 
      where: { _id: new ObjectId(id) } 
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }
    return lesson;
  }

  /**
   * Cập nhật bài học
   */
  async update(id: string, updateLessonDto: UpdateLessonDto, user: User): Promise<Lesson> {
    const lesson = await this.findOne(id); // Check lesson tồn tại

    // Kiểm tra quyền sở hữu thông qua khóa học cha
    await this.checkCourseOwnership(lesson.courseId.toHexString(), user);

    Object.assign(lesson, updateLessonDto);
    return this.lessonRepository.save(lesson);
  }

  /**
   * Xóa bài học
   */
  async remove(id: string, user: User): Promise<void> {
    const lesson = await this.findOne(id);
    await this.checkCourseOwnership(lesson.courseId.toHexString(), user);
    
    // Xóa progress liên quan
    await this.progressService.removeAllByLesson(lesson._id);
    
    await this.lessonRepository.remove(lesson);
  }
  /**
   * (HÀM MỚI) Đếm số bài học trong khóa
   */
  async countLessonsInCourse(courseId: ObjectId): Promise<number> {
    return this.lessonRepository.count({ where: { courseId } });
  }
}