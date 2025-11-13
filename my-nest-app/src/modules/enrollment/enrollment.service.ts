// src/enrollment/enrollment.service.ts
import { Injectable, NotFoundException, ForbiddenException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MongoRepository } from 'typeorm';
import { Enrollment } from './enrollment.entity';
import { ObjectId } from 'mongodb';
import { CourseService } from '../course/courses.service';
import { UserService } from '../user/user.service';
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/user.entity';
import { ProgressService } from '../progress/progress.service';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly enrollmentRepository: MongoRepository<Enrollment>, // Dùng MongoRepository mới có .aggregate

    @Inject(forwardRef(() => CourseService))
    private readonly courseService: CourseService,

    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,

    @Inject(forwardRef(() => ProgressService))
    private readonly progressService: ProgressService,
  ) {}

  /** Đăng ký khóa học (Student) */
  async enroll(courseId: string, user: User): Promise<Enrollment> {
    if (user.role !== Role.Student) {
      throw new ForbiddenException('Only students can enroll in courses');
    }

    await this.courseService.findOne(courseId);

    const existing = await this.enrollmentRepository.findOne({
      where: { userId: user._id, courseId: new ObjectId(courseId) },
    });

    if (existing) throw new ConflictException('You are already enrolled in this course');

    const newEnrollment = this.enrollmentRepository.create({
      userId: user._id,
      courseId: new ObjectId(courseId),
    });

    return this.enrollmentRepository.save(newEnrollment);
  }

  /** Lấy khóa học tôi đã đăng ký */
  async getMyEnrollments(user: User): Promise<any[]> {
    if (user.role !== Role.Student) {
      throw new ForbiddenException('Only students can view their enrollments');
    }

    const enrollments = await this.enrollmentRepository.find({ where: { userId: user._id } });
    const courseIds = enrollments.map(e => e.courseId);
    const courses = await this.courseService.findManyByIds(courseIds);

    return enrollments.map(e => ({
      enrollmentId: e._id,
      enrolledAt: e.enrolledAt,
      course: courses.find(c => c._id.equals(e.courseId)),
    }));
  }

  /** Lấy danh sách học viên 1 khóa học (Admin/Instructor) */
  async getStudentsInCourse(courseId: string, user: User): Promise<any[]> {
    const course = await this.courseService.findOne(courseId);
    if (user.role !== Role.Admin && !course.instructorId.equals(user._id)) {
      throw new ForbiddenException('You do not have permission to view students for this course');
    }

    const enrollments = await this.enrollmentRepository.find({ where: { courseId: new ObjectId(courseId) } });
    if (!enrollments.length) return [];

    const studentIds = enrollments.map(e => e.userId);
    const students = await this.userService.findManyByIds(studentIds);

    return enrollments.map(e => ({
      enrollmentId: e._id,
      enrolledAt: e.enrolledAt,
      student: students.find(s => s._id.equals(e.userId)),
    }));
  }

  /** Kiểm tra trạng thái đăng ký */
  async checkEnrollmentStatus(userId: ObjectId, courseId: ObjectId): Promise<boolean> {
    const enrollment = await this.enrollmentRepository.findOne({ where: { userId, courseId } });
    return !!enrollment;
  }

  /** Xóa tất cả enrollment khi xóa khóa học */
  async removeAllByCourseId(courseId: ObjectId): Promise<void> {
    const enrollments = await this.enrollmentRepository.find({ where: { courseId } });

    if (enrollments.length > 0) {
      const promises = enrollments.map(e => this.progressService.removeAllByCourse(e.userId, e.courseId));
      await Promise.all(promises);
    }

    await this.enrollmentRepository.delete({ courseId });
  }

  /** Đếm số lượng enrollment */
  async count(criteria: any = {}): Promise<number> {
    return this.enrollmentRepository.count({ where: criteria });
  }

  /** Tính tổng doanh thu (dùng MongoRepository.aggregate) */
  async calculateTotalRevenue(): Promise<number> {
    const pipeline = [
      { $lookup: { from: 'courses', localField: 'courseId', foreignField: '_id', as: 'courseDetails' } },
      { $unwind: '$courseDetails' },
      { $group: { _id: null, totalRevenue: { $sum: '$courseDetails.price' } } },
    ];

    const result = await this.enrollmentRepository.aggregate(pipeline).toArray();
    return result.length ? result[0].totalRevenue : 0;
  }
}
