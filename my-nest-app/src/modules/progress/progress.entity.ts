// src/progress/progress.entity.ts
import { Entity, ObjectIdColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('progress')
// 1 user chỉ có 1 bản ghi tiến độ cho 1 bài học
@Index(['userId', 'lessonId'], { unique: true }) 
export class Progress {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  @Index()
  userId: ObjectId; // ID của Student

  @Column()
  @Index()
  lessonId: ObjectId; // ID của Lesson

  @Column()
  @Index()
  courseId: ObjectId; // ID của Course (để truy vấn nhanh hơn)

  @Column({ type: 'boolean', default: false })
  completed: boolean; // Đã hoàn thành (xem video, click "đã xong")

  @Column({ type: 'number', nullable: true })
  quizScore: number; // Điểm số (ví dụ: 0-100)

  @UpdateDateColumn()
  updatedAt: Date;
}