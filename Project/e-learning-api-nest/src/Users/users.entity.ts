import {
  Column,
  CreateDateColumn,
  Entity,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { UserType } from 'src/untils/enums';
import { Exclude } from 'class-transformer';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Token } from 'src/Token/token.entity';
import { DeviceToken } from 'src/Notifications/device-token.entity';
import { Notification } from 'src/Notifications/notification.entity';
import { Enrollment } from 'src/Enrollment/enrollment.entity';
import { Wallet } from 'src/Wallet/wallet.entity';
import { Payment } from 'src/Payment/payment.entity';
import { Note } from 'src/Note/note.entity';


@Entity({ name: 'users' })
export class User {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  userName: string;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: false })
  email: string;

  @Column({ default: false })
  confirmEmail: boolean;

  @Column({ type: 'varchar', length: 100, nullable: false })
  @Exclude()
  password: string;

  @Column({ default: false })
  isDeleted: boolean;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.USER,
  })
  role: UserType;

  @Column({ type: 'varchar', length: 100, nullable: false })
  phone: string;

  @Column({ default: false })
  isLoggedIn: boolean;

  @Column({ type: 'varchar', default: null, nullable: true })
  refreshToken: string;

  @Column({ type: 'json', nullable: true })
  OTP?: { OTPCode: string; expireDate: Date };

  @Column({ type: 'int', default: 0 })
  OTPSentTimes: number;

  @OneToOne(() => Token, (token) => token.user)
  token: Token;

  @OneToMany(() => DeviceToken, (deviceToken) => deviceToken.user)
  deviceTokens: DeviceToken[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.user)
  enrollments: Enrollment[];

  @OneToOne(() => Wallet, wallet => wallet.user, { cascade: true })
  @JoinColumn() 
  wallet: Wallet;

  @OneToMany(() => Payment, (payment) => payment.user)
  payments: Payment[];

  @OneToMany(() => Note, note => note.user)
  notes: Note[];

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}