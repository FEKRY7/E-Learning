import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Course } from 'src/Course/course.entity';
import { User } from 'src/Users/users.entity';
import { EnrollmentType } from 'src/untils/enums';
import { Payment } from 'src/Payment/payment.entity';

@Entity({ name: 'enrollments' })
export class Enrollment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EnrollmentType, default: EnrollmentType.INSTRUCTOR })
  role: EnrollmentType;

  @Column({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  enrollmentDate: Date;

  @ManyToOne(() => Course, (course) => course.enrollments, {
    onDelete: 'CASCADE',
  })
  course: Course;

  @OneToMany(() => Payment, (payment) => payment.enrollment)
  payments: Payment[];

  @ManyToOne(() => User, (user) => user.enrollments, {
    onDelete: 'CASCADE',
  })
  user: User;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
