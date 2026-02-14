import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { Subscription } from './entities/subscription.entity';
import { User } from '../users/entities/user.entity';
import { Plan } from '../plans/entities/plan.entity';
import { PromoCode } from '../promo-codes/entities/promo-code.entity';
import { Payment } from '../payments/entities/payment.entity';
import { PricingModule } from '../pricing/pricing.module';
import { PaymentProvidersModule } from '../payment-providers/payment-providers.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, User, Plan, PromoCode, Payment]),
    forwardRef(() => PricingModule),
    forwardRef(() => PaymentProvidersModule),
    AuthModule,
  ],
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
