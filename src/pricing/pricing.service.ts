import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from '../plans/entities/plan.entity';
import { PromoCode } from '../promo-codes/entities/promo-code.entity';
import { PlanType, BillingPeriod, DiscountType } from '../common/enums';

export interface CalculatePriceInput {
  planType: PlanType;
  billingPeriod: BillingPeriod;
  seats: number;
  promoCode?: string;
}

export interface PriceCalculation {
  basePrice: number;
  pricePerSeat: number | null;
  seats: number;
  subtotal: number;
  annualDiscount: number;
  promoDiscount: number;
  finalPrice: number;
  billingPeriod: BillingPeriod;
  planType: PlanType;
  appliedPromoCode?: string;
  discountDetails: {
    annualDiscountPercent: number;
    promoDiscountType?: DiscountType;
    promoDiscountValue?: number;
  };
}

@Injectable()
export class PricingService {
  private readonly logger = new Logger(PricingService.name);
  private readonly ANNUAL_DISCOUNT_PERCENT = 17;

  constructor(
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
    @InjectRepository(PromoCode)
    private readonly promoCodeRepository: Repository<PromoCode>,
  ) {}

  async calculatePrice(input: CalculatePriceInput): Promise<PriceCalculation> {
    const { planType, billingPeriod, seats, promoCode } = input;

    const plan = await this.planRepository.findOne({
      where: { type: planType },
    });

    if (!plan) {
      throw new NotFoundException(`Plan not found: ${planType}`);
    }

    let subtotal = Number(plan.basePrice);

    if (plan.pricePerSeat && seats > 1) {
      subtotal += Number(plan.pricePerSeat) * (seats - 1); // First seat is included in base price
    }

    let annualDiscount = 0;
    if (billingPeriod === BillingPeriod.ANNUAL) {
      annualDiscount = subtotal * (this.ANNUAL_DISCOUNT_PERCENT / 100);
    }

    let promoDiscount = 0;
    let appliedPromoCode: string | undefined;
    let promoDiscountType: DiscountType | undefined;
    let promoDiscountValue: number | undefined;

    if (promoCode) {
      const promo = await this.validatePromoCode(promoCode);
      if (promo) {
        appliedPromoCode = promo.code;

        if (promo.discountType === DiscountType.PERCENTAGE) {
          const priceAfterAnnual = subtotal - annualDiscount;
          promoDiscount = priceAfterAnnual * (Number(promo.discountValue) / 100);
          promoDiscountType = DiscountType.PERCENTAGE;
          promoDiscountValue = Number(promo.discountValue);
        } else {
          promoDiscount = Number(promo.discountValue);
          promoDiscountType = DiscountType.FIXED;
          promoDiscountValue = Number(promo.discountValue);
        }
      }
    }

    // Calculate final price
    const finalPrice = Math.max(0, subtotal - annualDiscount - promoDiscount);

    return {
      basePrice: Number(plan.basePrice),
      pricePerSeat: plan.pricePerSeat ? Number(plan.pricePerSeat) : null,
      seats,
      subtotal: Math.round(subtotal * 100) / 100,
      annualDiscount: Math.round(annualDiscount * 100) / 100,
      promoDiscount: Math.round(promoDiscount * 100) / 100,
      finalPrice: Math.round(finalPrice * 100) / 100,
      billingPeriod,
      planType,
      appliedPromoCode,
      discountDetails: {
        annualDiscountPercent: this.ANNUAL_DISCOUNT_PERCENT,
        promoDiscountType,
        promoDiscountValue,
      },
    };
  }

  /**
   * Validate a promo code
   */
  async validatePromoCode(code: string): Promise<PromoCode | null> {
    const promo = await this.promoCodeRepository.findOne({
      where: { code: code.toUpperCase() },
    });

    if (!promo) {
      this.logger.warn(`Promo code not found: ${code}`);
      return null;
    }

    if (!promo.isActive) {
      this.logger.warn(`Promo code is inactive: ${code}`);
      return null;
    }

    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      this.logger.warn(`Promo code has expired: ${code}`);
      return null;
    }

    if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
      this.logger.warn(`Promo code usage limit reached: ${code}`);
      return null;
    }

    return promo;
  }

  /**
   * Get all available plans
   */
  async getAllPlans(): Promise<Plan[]> {
    return this.planRepository.find();
  }

  /**
   * Get plan by type
   */
  async getPlanByType(planType: PlanType): Promise<Plan> {
    const plan = await this.planRepository.findOne({
      where: { type: planType },
    });

    if (!plan) {
      throw new NotFoundException(`Plan not found: ${planType}`);
    }

    return plan;
  }
}
