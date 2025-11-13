// src/review/review.entity.ts
import { Entity, ObjectIdColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('reviews')
// Đảm bảo 1 user chỉ review 1 course 1 lần
@Index(['courseId', 'userId'], { unique: true })
export class Review {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  @Index()
  courseId: ObjectId;

  @Column()
  @Index()
  userId: ObjectId; // ID của Student

  @Column({ type: 'int' })
  rating: number; // 1, 2, 3, 4, 5

  @Column('text', { nullable: true })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}