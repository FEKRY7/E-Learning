import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { PaymentService } from './Payment.service';
import { Payment } from './payment.entity';
import { PaymentController } from './payment.controller';
import { WalletModule } from 'src/Wallet/wallet.module';
import { Wallet } from 'src/Wallet/wallet.entity';
import { StripeService } from './stripe.service';
import { Enrollment } from 'src/Enrollment/enrollment.entity';



@Module({
  controllers: [PaymentController],
  providers: [PaymentService,StripeService],
  exports: [PaymentService],
  imports: [
    TypeOrmModule.forFeature([Payment,Wallet,Enrollment]),
    forwardRef(() => UsersModule),
    JwtModule,
    WalletModule,
  ],
})
export class PaymentsModule {}