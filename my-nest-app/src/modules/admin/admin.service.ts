import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { CourseService } from '../course/courses.service';
import { EnrollmentService } from '../enrollment/enrollment.service';
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,

    @Inject(forwardRef(() => CourseService))
    private readonly courseService: CourseService,

    @Inject(forwardRef(() => EnrollmentService))
    private readonly enrollmentService: EnrollmentService,
  ) {}

  /**
   * 📊 Lấy tất cả thống kê cho Dashboard
   */
  async getDashboardStats(): Promise<any> {
    try {
      const [
        totalStudents,
        totalInstructors,
        totalAdmins,
        totalCourses,
        totalEnrollments,
        totalRevenue,
      ] = await Promise.all([
        this.userService.count({ role: Role.Student }),
        this.userService.count({ role: Role.Instructor }),
        this.userService.count({ role: Role.Admin }),
        this.courseService.count(),
        this.enrollmentService.count(),
        this.enrollmentService.calculateTotalRevenue?.() || 0, // tránh lỗi nếu chưa có hàm này
      ]);

      const totalUsers = totalStudents + totalInstructors + totalAdmins;

      return {
        users: {
          total: totalUsers,
          students: totalStudents,
          instructors: totalInstructors,
          admins: totalAdmins,
        },
        courses: {
          total: totalCourses,
        },
        enrollments: {
          total: totalEnrollments,
        },
        revenue: {
          total: totalRevenue || 0,
        },
      };
    } catch (error) {
      console.error('❌ Lỗi lấy thống kê dashboard:', error);
      throw error;
    }
  }

  /**
   * 👤 Cập nhật vai trò của người dùng
   */
  async updateUserRole(id: string, role: Role): Promise<Partial<User>> {
    try {
      const updatedUser = await this.userService.update(id, { role });

      if (!updatedUser) {
        throw new Error('Không tìm thấy người dùng');
      }

      // Loại bỏ các trường nhạy cảm
      const { password, hashedRefreshToken, ...safeUser } = updatedUser as any;
      return safeUser;
    } catch (error) {
      console.error('❌ Lỗi cập nhật vai trò người dùng:', error);
      throw error;
    }
  }
}
