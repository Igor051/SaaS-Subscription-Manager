import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PricingService } from './pricing.service';
import { Plan } from '../plans/entities/plan.entity';
import { PromoCode } from '../promo-codes/entities/promo-code.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Plan, PromoCode]),
  ],
  providers: [PricingService],
  exports: [PricingService],
})
export class PricingModule {}
