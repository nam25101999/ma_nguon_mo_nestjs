import { Entity, Column, ObjectIdColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ObjectId } from 'mongodb';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

@Entity('lessons')
export class Lesson {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  @Index()
  courseId: ObjectId;

  @Column({ length: 255 })
  title: string;

  @Column('text', { nullable: true })
  content?: string;

  @Column({ nullable: true })
  videoUrl?: string;

  @Column({ type: 'simple-json', nullable: true })
  quiz?: QuizQuestion[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
