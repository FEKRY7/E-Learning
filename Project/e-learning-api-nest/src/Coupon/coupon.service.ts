import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OtpService } from 'src/Users/otpGenerator.provider';
import { CreateCouponDto } from './dtos/create-coupon.dto';
import { Coupon } from './coupon.entity';
import { UpdateCouponDto } from './dtos/update-coupon.dto';
import { CouponStatus } from 'src/untils/enums';
import { ApplyCouponDto } from './dtos/apply-coupon.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    private readonly otpService: OtpService,
  ) { }

  public async createCoupon(createCouponDto: CreateCouponDto) {
    const { discountPercentage, expiry_date, usageLimit = 1, minimumOrderAmount = 0 } = createCouponDto;

    if (new Date(expiry_date) <= new Date()) {
      throw new BadRequestException('Expiry date must be in the future');
    }

    if (discountPercentage <= 0 || discountPercentage > 100) {
      throw new BadRequestException('Discount must be between 1 and 100');
    }

    const code = this.otpService.generateOTP2();

    try {
      const coupon = this.couponRepository.create({
        code,
        discountPercentage,
        expiry_date,
        usageLimit,
        usedCount: 0,
        minimumOrderAmount,
        couponStatus: expiry_date <= new Date() ? CouponStatus.INACTIVE : CouponStatus.ACTIVE,
      });

      await this.couponRepository.save(coupon);

      return {
        message: 'Coupon created successfully',
        coupon,
      };
    } catch (error) {
      if (error.code === process.env.DB_UNIQUE_VIOLATION_CODE) {
        throw new BadRequestException('Coupon code already exists, try again');
      }
      throw error;
    }
  }


  public async updateCoupon(id: number, updateCouponDto: UpdateCouponDto) {
    const { discountPercentage, expiry_date, usageLimit, minimumOrderAmount } = updateCouponDto;

    const coupon = await this.couponRepository.findOne({ where: { id } });
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    if (discountPercentage !== undefined) {
      if (discountPercentage <= 0 || discountPercentage > 100) {
        throw new BadRequestException('Discount must be between 1 and 100');
      }
      coupon.discountPercentage = parseFloat(discountPercentage.toFixed(2));
    }

    if (expiry_date) {
      if (new Date(expiry_date) <= new Date()) {
        throw new BadRequestException('Expiry date must be in the future');
      }
      coupon.expiry_date = expiry_date;
    }

    if (usageLimit !== undefined) {
      coupon.usageLimit = usageLimit;
    }

    if (minimumOrderAmount !== undefined) {
      coupon.minimumOrderAmount = minimumOrderAmount;
    }

    coupon.couponStatus = coupon.expiry_date <= new Date() ? CouponStatus.INACTIVE : CouponStatus.ACTIVE;

    return this.couponRepository.save(coupon);
  }

  async getAllCoupons(): Promise<Coupon[]> {
    return this.couponRepository.find({
      order: { createdAt: 'DESC' },
    });
  }


  public async getCouponById(id: number): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({ where: { id } });
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    return coupon;
  }

  public async getCouponByCode(code: string): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({ where: { code } });
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    return coupon;
  }


  public async deleteCoupon(id: number) {
    const coupon = await this.getCouponById(id);
    await this.couponRepository.remove(coupon);
    return { message: 'Coupon deleted successfully' };
  }

  public async applyCoupon(applyCouponDto:ApplyCouponDto) {
    const { code, orderAmount } = applyCouponDto;
    const coupon = await this.getCouponByCode(code);
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    if (coupon.couponStatus !== CouponStatus.ACTIVE) {
      throw new BadRequestException('Coupon is inactive');
    }

    if (coupon.expiry_date <= new Date()) {
      coupon.couponStatus = CouponStatus.INACTIVE;
      await this.couponRepository.save(coupon);
      throw new BadRequestException('Coupon has expired');
    }

    if (orderAmount < coupon.minimumOrderAmount) {
      throw new BadRequestException(
        `Order must be at least ${coupon.minimumOrderAmount} to use this coupon`,
      );
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    coupon.usedCount += 1;
    await this.couponRepository.save(coupon);

    const discountAmount = (orderAmount * coupon.discountPercentage) / 100;
    const finalAmount = orderAmount - discountAmount;

    return {
      message: 'Coupon applied successfully',
      couponCode: coupon.code,
      discountPercentage: coupon.discountPercentage,
      discountAmount,
      finalAmount,
    };
  }
}





