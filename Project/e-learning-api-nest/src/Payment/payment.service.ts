import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Payment } from './payment.entity';
import { StripeService } from './stripe.service';
import { CreatePaymentDto } from './dtos/create-payment.dto';
import { PaymentMethod, PaymentStatus } from 'src/untils/enums';
import { WalletService } from 'src/Wallet/wallet.service';
import { JWTPayloadType } from 'src/untils/types';
import { UsersService } from 'src/Users/users.service';
import { Enrollment } from 'src/Enrollment/enrollment.entity';

@Injectable()
export class PaymentService {
  logger: any;

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Enrollment)
    private readonly enrollmentRepository: Repository<Enrollment>,

    private readonly stripeService: StripeService,

    private readonly walletService: WalletService,

    private readonly usersService: UsersService,

    private readonly dataSource: DataSource,
  ) { }

  public async createPayment(
    dto: CreatePaymentDto,
    payload: JWTPayloadType,
  ) {
    const { amount, enrollmentId, payment_method } = dto;

    const user = await this.usersService.getCurrentUser(payload.id);

    if (amount <= 0) {
      throw new BadRequestException('Invalid amount');
    }

    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
      relations: ['user'],
    });

    if (!enrollment) {
      throw new BadRequestException('Enrollment not found');
    }

    if (enrollment.user.id !== payload.id) {
      throw new BadRequestException('Unauthorized enrollment');
    }

    switch (payment_method) {

      // 🟢 CASH
      case PaymentMethod.CASH: {
        const payment = this.paymentRepository.create({
          user,
          enrollment,
          amount: amount.toString(),
          payment_method: PaymentMethod.CASH,
          status: PaymentStatus.PAID,
          payment_date: new Date(),
        });

        return await this.paymentRepository.save(payment);
      }

      // 🟣 WALLET
      case PaymentMethod.WALLET: {
        return await this.dataSource.transaction(async (manager) => {

          await this.walletService.payFromWallet(
            payload.id,
            amount,
            manager,
          );

          const payment = manager.create(Payment, {
            user,
            enrollment,
            amount: amount.toString(),
            payment_method: PaymentMethod.WALLET,
            status: PaymentStatus.PAID,
            payment_date: new Date(),
          });

          return await manager.save(payment);
        });
      }

      // 🔵 CARD (Stripe)
      case PaymentMethod.CARD: {
        const paymentIntent =
          await this.stripeService.createPaymentIntent(amount);

        const payment = this.paymentRepository.create({
          user,
          enrollment,
          amount: amount.toString(),
          payment_method: PaymentMethod.CARD,
          status: PaymentStatus.PENDING,
          stripe_payment_intent_id: paymentIntent.id,
        });

        await this.paymentRepository.save(payment);

        return {
          paymentId: payment.id,
          clientSecret: paymentIntent.client_secret,
        };
      }

      default:
        throw new BadRequestException('Invalid payment method');
    }
  }


  public async handleStripeWebhook(payloadString: string, signature: string) {
    let event: any;

    try {
    //  event = this.stripeService.verifyWebhook(signature, payloadString);
     event = JSON.parse(payloadString);
    } catch (err) {
      console.error('Failed to parse payload:', err);
      throw new BadRequestException('Invalid Stripe payload');
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object as { id: string };
        const payment = await this.paymentRepository.findOne({
          where: { stripe_payment_intent_id: intent.id },
        });

        if (!payment) return;

        payment.status = PaymentStatus.PAID;
        payment.payment_date = new Date();
        await this.paymentRepository.save(payment);
        break;
      }

      case 'payment_intent.payment_failed': {
        const intent = event.data.object as { id: string };
        await this.paymentRepository.update(
          { stripe_payment_intent_id: intent.id },
          { status: PaymentStatus.FAILED },
        );
        break;
      }
    }

    return { ok: true, event };
  }

  // postman  
  // in haders 
  // Content-Type/ application/json
  // stripe-signature / test
  // in raw
  // "type": "payment_intent.succeeded",
  // "data": {
  //   "object": {
  //     "id": "pi_3T4kymCQXnunbGPV1TIM2Qx6"
  //   }
  // }
}
