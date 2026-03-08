import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Headers,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { JWTPayloadType } from 'src/untils/types';
import { PaymentService } from './Payment.service';
import { CreatePaymentDto } from './dtos/create-payment.dto';
import { AuthGuard } from 'src/guards/auth.guard';

@Controller('/api/payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // POST: /api/payment
  @Post()
  @UseGuards(AuthGuard)
  async createPayment(
    @Body() dto: CreatePaymentDto,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.paymentService.createPayment(dto, payload);
  }

  // Stripe webhook endpoint
@Post('stripe/webhook')
async handleStripeWebhook(
  @Headers('stripe-signature') signature: string,
  @Req() req: Request,
) {
  console.log('Raw body type:', typeof req.body);
  console.log('Raw body instanceof Buffer:', req.body instanceof Buffer);

  if (!signature) {
    throw new BadRequestException('Stripe signature missing');
  }

  const payload: string = req.body instanceof Buffer
    ? req.body.toString('utf8')
    : JSON.stringify(req.body);

  return await this.paymentService.handleStripeWebhook(payload, signature);
}
}
