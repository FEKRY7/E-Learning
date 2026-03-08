import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { Coupon } from './coupon.entity';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';


@Module({
  controllers: [CouponController],
  providers: [CouponService],
  exports: [CouponService],
  imports: [
    TypeOrmModule.forFeature([Coupon]),
    forwardRef(() => UsersModule),
    JwtModule,
  ], 
})
export class CouponsModule {}