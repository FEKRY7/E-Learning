import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Category } from 'src/Category/category.entity';
import { Enrollment } from 'src/Enrollment/enrollment.entity';
import { Section } from 'src/Section/section.entity';
import { Quiz } from 'src/Quiz/quiz.entity';

@Entity({ name: 'courses' })
export class Course {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'json',
    nullable: true,
    default: { secure_url: '', public_id: '' },
  })
  poster_url: { secure_url: string; public_id: string };

  @Column({ type: 'varchar', nullable: false })
  title: string;

  @Column({ type: 'text', nullable: false })
  description: string;

  @Column({ type: 'float', nullable: false })
  price: number;

  @ManyToOne(() => Category, (category) => category.courses)
  category: Category;

  @OneToMany(() => Section, (section) => section.course)
  sections: Section[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.course)
  enrollments: Enrollment[];

  @OneToMany(() => Quiz, (quiz) => quiz.course)
  quizzes: Quiz[];

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
