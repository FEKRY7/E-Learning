import {
  Column,
  CreateDateColumn,
  Entity,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Course } from 'src/Course/course.entity';
import { Question } from 'src/Question/question.entity';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';

@Entity({ name: 'quizzes' })
export class Quiz {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'int' })
  duration: number; // seconds

  @Column({ type: 'int', default: 50 })
  passScore: number; // percentage (50% default)

  @Column({ default: true })
  isActive: boolean;

  // 🔗 Quiz belongs to one course
  @ManyToOne(() => Course, (course) => course.quizzes, {
    onDelete: 'CASCADE',
  })
  course: Course;

  // 🔗 Quiz has many questions
  @OneToMany(() => Question, (question) => question.quiz)
  questions: Question[];

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;
  
  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
