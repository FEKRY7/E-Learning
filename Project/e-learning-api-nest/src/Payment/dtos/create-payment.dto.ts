import { IsEnum, IsNumber, IsPositive, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from 'src/untils/enums';

export class CreatePaymentDto {

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  amount: number;

  @Type(() => Number)
  @IsInt()
  enrollmentId: number;

  @IsEnum(PaymentMethod)
  payment_method: PaymentMethod;
}