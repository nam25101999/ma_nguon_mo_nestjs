// src/enrollment/enrollment.entity.ts
import { Entity, ObjectIdColumn, Column, CreateDateColumn, Index } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('enrollments')
// Đánh index (chỉ mục) composite để đảm bảo 1 user chỉ đăng ký 1 khóa học 1 lần
// và tăng tốc độ truy vấn
@Index(['userId', 'courseId'], { unique: true })
export class Enrollment {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  @Index()
  userId: ObjectId; // ID của Student

  @Column()
  @Index()
  courseId: ObjectId; // ID của Course

  @CreateDateColumn()
  enrolledAt: Date; // Ngày đăng ký
  
  // Bạn có thể mở rộng thêm ở đây, ví dụ:
  // @Column({ type: 'number', default: 0 })
  // progress: number; // Tiến độ (0-100)
}