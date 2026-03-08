import {
  Column,
  CreateDateColumn,
  Entity,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { PaymentMethod, PaymentStatus } from 'src/untils/enums';
import { User } from 'src/Users/users.entity';
import { Enrollment } from 'src/Enrollment/enrollment.entity';

@Entity({ name: 'payments' })
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  // 🧍 User who made the payment
  @ManyToOne(() => User, (user) => user.payments, {
    onDelete: 'CASCADE',
  })
  user: User;

  @ManyToOne(() => Enrollment, (enrollment) => enrollment.payments, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  enrollment: Enrollment;

  // 💰 Amount
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: string; // ⚠️ decimal = string

  // 💳 Payment method
  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  payment_method: PaymentMethod;

  // 📌 Status
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  // 🔵 Stripe PaymentIntent ID
  @Column({ nullable: true })
  stripe_payment_intent_id?: string;

  // 📅 Payment date
  @Column({ type: 'timestamp', nullable: true })
  payment_date?: Date;

  // 🕒 Timestamps
  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
