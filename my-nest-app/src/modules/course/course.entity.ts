// src/course/course.entity.ts
import { Entity, Column, ObjectIdColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('courses')
export class Course {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column({ length: 255 })
  title: string;

  @Column('text')
  description: string;

  @Column()
  category: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ nullable: true })
  videoUrl: string; // Link video giới thiệu

  @Column()
  @Index() // Đánh index để tìm kiếm theo instructor nhanh hơn
  instructorId: ObjectId; // Liên kết tới User (Instructor)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'number', default: 0 })
  averageRating: number; // Điểm trung bình (0-5)

  @Column({ type: 'int', default: 0 })
  totalRatings: number; // Tổng số lượt đánh giá

  @Column({ type: 'number', default: 0 })
  price: number; // Giá của khóa học
}