import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dtos/create-coupon.dto';
import { UpdateCouponDto } from './dtos/update-coupon.dto';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { UserType } from 'src/untils/enums';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { ApplyCouponDto } from './dtos/apply-coupon.dto';

@Controller('/api/coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) { }

  // POST: /api/coupon
  @Post()
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async createCoupon(@Body() createCouponDto: CreateCouponDto) {
    return this.couponService.createCoupon(createCouponDto);
  }

  // PUT: /api/coupon/:id
  @Put(':id')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async updateCoupon(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCouponDto: UpdateCouponDto,
  ) {
    return this.couponService.updateCoupon(id, updateCouponDto);
  }

  // GET: /api/coupon
  @Get()
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async getAllCoupons() {
    return this.couponService.getAllCoupons();
  }

  // GET: /api/coupon/:id
  @Get(':id')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async getCouponById(@Param('id', ParseIntPipe) id: number) {
    return this.couponService.getCouponById(id);
  }

  // GET: /api/coupon/code/:code
  @Get('code/:code')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async getCouponByCode(@Param('code') code: string) {
    return this.couponService.getCouponByCode(code);
  }

  // DELETE: /api/coupon/:id
  @Delete(':id')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async deleteCoupon(@Param('id', ParseIntPipe) id: number) {
    return this.couponService.deleteCoupon(id);
  }

  // POST: /api/coupon/apply
  @Post('apply')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async applyCoupon(@Body() applyCouponDto: ApplyCouponDto) {
    return this.couponService.applyCoupon(applyCouponDto);
  }

}
