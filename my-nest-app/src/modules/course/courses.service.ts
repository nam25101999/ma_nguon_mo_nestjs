// src/modules/course/course.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './course.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { ObjectId } from 'mongodb';
import { Role } from '../../common/enums/role.enum';
import { EnrollmentService } from '../enrollment/enrollment.service';
import { LessonService } from '../lesson/lesson.service';
import { User } from '../user/user.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,

    @Inject(forwardRef(() => LessonService))
    private readonly lessonService: LessonService,

    @Inject(forwardRef(() => EnrollmentService))
    private readonly enrollmentService: EnrollmentService,

    private readonly dataSource: DataSource, // 🔹 để lấy instructor info
  ) {}

  /**
   * ✅ Tạo khóa học mới
   */
  async create(createCourseDto: CreateCourseDto, instructorId: ObjectId): Promise<Course> {
    const newCourse = this.courseRepository.create({
      ...createCourseDto,
      instructorId: instructorId,
      price: createCourseDto.price ?? 0, // 🔹 đảm bảo có trường price
    });
    return this.courseRepository.save(newCourse);
  }

  /**
   * ✅ Lấy tất cả khóa học — có hiển thị thông tin giảng viên
   */
  async findAll(): Promise<any[]> {
    const courses = await this.courseRepository.find();
    const userRepo = this.dataSource.getMongoRepository(User);

    const withInstructor = await Promise.all(
      courses.map(async (course) => {
        let instructor: User | null = null;

        instructor = await userRepo.findOne({
          where: { _id: course.instructorId },
        });

        if (!instructor) {
          throw new NotFoundException(`Instructor not found for course ID ${course._id}`);
        }

        return {
          ...course,
          instructor: {
            id: instructor._id.toHexString(),
            fullName: instructor.fullName,
            email: instructor.email,
          },
        };
      }),
    );

    return withInstructor;
  }

  /**
   * ✅ Lấy 1 khóa học theo ID
   */
  async findOne(id: string): Promise<Course> {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid course ID format');
    }
    const course = await this.courseRepository.findOne({
      where: { _id: new ObjectId(id) },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }
    return course;
  }

  /**
   * ✅ Cập nhật khóa học
   */
  async update(id: string, updateCourseDto: UpdateCourseDto, userId: ObjectId, userRole: Role): Promise<Course> {
    const course = await this.findOne(id);

    if (userRole !== Role.Admin && course.instructorId.toHexString() !== userId.toHexString()) {
      throw new ForbiddenException('You are not allowed to update this course');
    }

    Object.assign(course, updateCourseDto);
    return this.courseRepository.save(course);
  }

  /**
   * ✅ Xóa khóa học (có xóa cả bài học & đăng ký)
   */
  async remove(id: string, userId: ObjectId, userRole: Role): Promise<void> {
    const course = await this.findOne(id);

    if (userRole !== Role.Admin && course.instructorId.toHexString() !== userId.toHexString()) {
      throw new ForbiddenException('You are not allowed to delete this course');
    }

    await Promise.all([
      this.lessonService.removeAllByCourseId(course._id),
      this.enrollmentService.removeAllByCourseId(course._id),
    ]);

    await this.courseRepository.remove(course);
  }

  /**
   * ✅ Dùng trong EnrollmentService hoặc ReportService
   */
  async findManyByIds(ids: ObjectId[]): Promise<Course[]> {
    if (!ids || ids.length === 0) return [];
    return this.courseRepository.find({
      where: {
        _id: { $in: ids } as any,
      },
    });
  }

  /**
   * ✅ Cập nhật rating
   */
  async updateRating(courseId: ObjectId, avgRating: number, totalRatings: number): Promise<void> {
    await this.courseRepository.update(
      { _id: courseId },
      {
        averageRating: avgRating,
        totalRatings: totalRatings,
      },
    );
  }

  /**
   * ✅ Đếm số lượng khóa học
   */
  async count(criteria: any = {}): Promise<number> {
    return this.courseRepository.count({ where: criteria });
  }
}
