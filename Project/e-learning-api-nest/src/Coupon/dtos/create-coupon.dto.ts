import {
  IsNumber,
  Min,
  Max,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateCouponDto {
  @IsNumber()
  @Min(1)
  @Max(100)
  discountPercentage: number;

  @IsDateString()
  expiry_date: Date;

  @IsNumber()
  @Min(1)
  @IsOptional()
  usageLimit?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  minimumOrderAmount?: number; 
}