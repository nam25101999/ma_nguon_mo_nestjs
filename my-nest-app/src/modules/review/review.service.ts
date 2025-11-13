// src/review/review.service.ts
import { Injectable, NotFoundException, ForbiddenException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ObjectId } from 'mongodb';
import { User } from '../user/user.entity';
import { Role } from '../../common/enums/role.enum';
import { EnrollmentService } from '../enrollment/enrollment.service';
import { CourseService } from '../course/courses.service';
import { UserService } from '../user/user.service';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @Inject(forwardRef(() => EnrollmentService))
    private readonly enrollmentService: EnrollmentService,
    
    @Inject(forwardRef(() => CourseService))
    private readonly courseService: CourseService,
    
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  /**
   * Helper: Tính toán và cập nhật điểm trung bình cho khóa học
   */
  private async updateCourseAverageRating(courseId: ObjectId) {
    // Dùng Aggregation Pipeline của MongoDB để tính toán hiệu quả
    const pipeline = [
      { $match: { courseId: courseId } },
      {
        $group: {
          _id: '$courseId',
          avgRating: { $avg: '$rating' },
          total: { $sum: 1 },
        },
      },
    ];

    const raw = await this.reviewRepository
    .createQueryBuilder('review')
    .select('AVG(review.rating)', 'avgRating')
    .addSelect('COUNT(review._id)', 'total')
    .where('review.courseId = :courseId', { courseId: new ObjectId(courseId) })
    .getRawOne();

    let avgRating = 0;
    let total = 0;

    if (raw) {
    avgRating = parseFloat(Number(raw.avgRating || 0).toFixed(1));
    total = Number(raw.total || 0);
    }


    // Gọi service của Course để cập nhật
    await this.courseService.updateRating(courseId, avgRating, total);
  }

  /**
   * Tạo đánh giá mới (Student)
   */
  async create(courseId: string, user: User, createReviewDto: CreateReviewDto): Promise<Review> {
    // 1. Kiểm tra xem student đã enroll khóa học này chưa
    const isEnrolled = await this.enrollmentService.checkEnrollmentStatus(user._id, new ObjectId(courseId));
    if (!isEnrolled) {
      throw new ForbiddenException('You must be enrolled in this course to leave a review');
    }

    // 2. Tạo và lưu review
    try {
      const newReview = this.reviewRepository.create({
        ...createReviewDto,
        courseId: new ObjectId(courseId),
        userId: user._id,
      });
      
      const savedReview = await this.reviewRepository.save(newReview);
      
      // 3. Cập nhật điểm trung bình
      await this.updateCourseAverageRating(new ObjectId(courseId));
      
      return savedReview;
      
    } catch (error) {
      // Bắt lỗi unique (code 11000)
      if (error.code === 11000) {
        throw new ConflictException('You have already reviewed this course');
      }
      throw error;
    }
  }

  /**
   * Lấy tất cả review của 1 khóa học (Public)
   * Chúng ta sẽ "populate" thông tin user
   */
  async findByCourse(courseId: string): Promise<any[]> {
    const reviews = await this.reviewRepository.find({
      where: { courseId: new ObjectId(courseId) },
      order: { createdAt: 'DESC' }, // Mới nhất lên trước
    });

    if (reviews.length === 0) {
        return [];
    }

    // Lấy IDs của user
    const userIds = reviews.map(r => r.userId);
    // Lấy thông tin user (chỉ tên, email)
    const users = await this.userService.findManyByIds(userIds);
    
    // Map thông tin user vào review
    return reviews.map(review => {
        const user = users.find(u => u._id.equals(review.userId));
        return {
            ...review,
            user: {
                fullName: user ? user.fullName : 'Anonymous',
                // Thêm avatar nếu có
            }
        };
    });
  }

  /**
   * Cập nhật review (Student sở hữu)
   */
  async update(id: string, user: User, updateReviewDto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviewRepository.findOne({ where: { _id: new ObjectId(id) }});
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Check quyền sở hữu
    if (review.userId.toHexString() !== user._id.toHexString()) {
      throw new ForbiddenException('You are not allowed to update this review');
    }

    Object.assign(review, updateReviewDto);
    const updatedReview = await this.reviewRepository.save(review);

    // Cập nhật lại điểm trung bình
    await this.updateCourseAverageRating(review.courseId);

    return updatedReview;
  }

  /**
   * Xóa review (Student sở hữu hoặc Admin)
   */
  async remove(id: string, user: User): Promise<void> {
    const review = await this.reviewRepository.findOne({ where: { _id: new ObjectId(id) }});
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Check quyền: 1 là chủ, 2 là Admin
    if (review.userId.toHexString() !== user._id.toHexString() && user.role !== Role.Admin) {
      throw new ForbiddenException('You are not allowed to delete this review');
    }

    await this.reviewRepository.remove(review);

    // Cập nhật lại điểm trung bình
    await this.updateCourseAverageRating(review.courseId);
  }
}