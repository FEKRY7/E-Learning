import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { CouponStatus } from 'src/untils/enums';

@Entity({ name: 'coupons' })
export class Coupon {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: false })
  code: string;

  @Column({ type: 'float', nullable: false })
  discountPercentage: number;

  @Column({ type: 'timestamp', nullable: false })
  expiry_date: Date;

  @Column({
    type: 'enum',
    enum: CouponStatus,
    default: CouponStatus.ACTIVE,
  })
  couponStatus: CouponStatus;

  @Column({ type: 'int', default: 1 })
  usageLimit: number;

  @Column({ type: 'int', default: 0 })         
  usedCount: number;

  @Column({ type: 'float', default: 0 })         
  minimumOrderAmount: number;

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}