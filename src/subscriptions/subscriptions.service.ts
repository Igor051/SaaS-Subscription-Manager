import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from './entities/subscription.entity';
import { User } from '../users/entities/user.entity';
import { Plan } from '../plans/entities/plan.entity';
import { PromoCode } from '../promo-codes/entities/promo-code.entity';
import { Payment } from '../payments/entities/payment.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { PricingService, PriceCalculation } from '../pricing/pricing.service';
import { PaymentProvidersService } from '../payment-providers/payment-providers.service';
import { PlanType, BillingPeriod, SubscriptionStatus, PaymentStatus } from '../common/enums';

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
    @InjectRepository(PromoCode)
    private readonly promoCodeRepository: Repository<PromoCode>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly pricingService: PricingService,
    private readonly paymentProvidersService: PaymentProvidersService,
  ) {}

  async findAllForUser(userId: string): Promise<Subscription[]> {
    return this.subscriptionRepository.find({
      where: { user: { id: userId } },
      relations: ['plan', 'promoCode', 'payments'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id },
      relations: ['user', 'plan', 'promoCode', 'payments'],
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription with ID ${id} not found`);
    }

    return subscription;
  }

  async getActiveSubscription(userId: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findOne({
      where: { 
        user: { id: userId },
        status: SubscriptionStatus.ACTIVE,
      },
      relations: ['plan', 'promoCode'],
      order: { createdAt: 'DESC' },
    });
  }

  async calculatePrice(userId: string, dto: CreateSubscriptionDto): Promise<PriceCalculation> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.pricingService.calculatePrice({
      planType: dto.planType,
      billingPeriod: dto.billingPeriod,
      seats: dto.seats || 1,
      promoCode: dto.promoCode,
    });
  }

  async createSubscription(userId: string, dto: CreateSubscriptionDto): Promise<{ subscription: Subscription; payment: Payment }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const plan = await this.planRepository.findOne({
      where: { type: dto.planType },
    });
    if (!plan) {
      throw new NotFoundException(`Plan not found: ${dto.planType}`);
    }

    const priceCalculation = await this.pricingService.calculatePrice({
      planType: dto.planType,
      billingPeriod: dto.billingPeriod,
      seats: dto.seats || 1,
      promoCode: dto.promoCode,
    });

    let promoCode: PromoCode | null = null;
    if (dto.promoCode) {
      promoCode = await this.promoCodeRepository.findOne({
        where: { code: dto.promoCode.toUpperCase() },
      });
    }

    const startDate = new Date();
    const endDate = new Date();
    if (dto.billingPeriod === BillingPeriod.ANNUAL) {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    const subscription = this.subscriptionRepository.create({
      user,
      plan,
      promoCode: promoCode || undefined,
      billingPeriod: dto.billingPeriod,
      seats: dto.seats || 1,
      status: SubscriptionStatus.ACTIVE,
      finalPrice: priceCalculation.finalPrice,
      startDate,
      endDate,
    });

    const savedSubscription = await this.subscriptionRepository.save(subscription);

    const providerName = this.paymentProvidersService.getProviderName(user.region);
    
    const paymentResult = await this.paymentProvidersService.createPayment(
      user.region,
      {
        amount: priceCalculation.finalPrice,
        currency: 'USD',
        description: `${plan.name} subscription - ${dto.billingPeriod}`,
        customerEmail: user.email,
      },
    );

    const payment = this.paymentRepository.create({
      subscription: savedSubscription,
      user,
      provider: providerName,
      amount: priceCalculation.finalPrice,
      currency: 'USD',
      status: paymentResult.success ? PaymentStatus.SUCCESS : PaymentStatus.PENDING,
      transactionId: paymentResult.transactionId || `pending_${Date.now()}`,
    });

    const savedPayment = await this.paymentRepository.save(payment);

    if (promoCode) {
      await this.promoCodeRepository.increment({ id: promoCode.id }, 'usedCount', 1);
    }

    this.logger.log(`Created subscription ${savedSubscription.id} for user ${userId}`);

    return {
      subscription: savedSubscription,
      payment: savedPayment,
    };
  }

  async cancel(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['user', 'plan'],
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription with ID ${id} not found`);
    }

    if (subscription.status === SubscriptionStatus.CANCELED) {
      throw new BadRequestException('Subscription is already canceled');
    }

    subscription.status = SubscriptionStatus.CANCELED;
    return this.subscriptionRepository.save(subscription);
  }

  async update(id: string, userId: string, dto: Partial<CreateSubscriptionDto>): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['user', 'plan', 'promoCode'],
    });

    if(!dto){
      throw new BadRequestException('No update data provided');
    }

    if (!subscription) {
      throw new NotFoundException(`Subscription with ID ${id} not found`);
    }

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new BadRequestException('Can only update active subscriptions');
    }

    if (dto.seats !== undefined) {
      subscription.seats = dto.seats;
    }

    if (dto.planType || dto.billingPeriod || dto.seats || dto.promoCode !== undefined) {
      const priceCalculation = await this.pricingService.calculatePrice({
        planType: dto.planType || subscription.plan.type,
        billingPeriod: dto.billingPeriod || subscription.billingPeriod,
        seats: dto.seats || subscription.seats,
        promoCode: dto.promoCode,
      });

      subscription.finalPrice = priceCalculation.finalPrice;
    }

    return this.subscriptionRepository.save(subscription);
  }


  async renew(id: string, userId: string): Promise<{ subscription: Subscription; payment: Payment }> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['user', 'plan', 'promoCode'],
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription with ID ${id} not found`);
    }

    const startDate = new Date();
    const endDate = new Date();
    if (subscription.billingPeriod === BillingPeriod.ANNUAL) {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    const priceCalculation = await this.pricingService.calculatePrice({
      planType: subscription.plan.type,
      billingPeriod: subscription.billingPeriod,
      seats: subscription.seats,
      promoCode: subscription.promoCode?.code,
    });

    subscription.startDate = startDate;
    subscription.endDate = endDate;
    subscription.status = SubscriptionStatus.ACTIVE;
    subscription.finalPrice = priceCalculation.finalPrice;

    const savedSubscription = await this.subscriptionRepository.save(subscription);

    const providerName = this.paymentProvidersService.getProviderName(subscription.user.region);
    
    const paymentResult = await this.paymentProvidersService.createPayment(
      subscription.user.region,
      {
        amount: priceCalculation.finalPrice,
        currency: 'USD',
        description: `${subscription.plan.name} subscription renewal - ${subscription.billingPeriod}`,
        customerEmail: subscription.user.email,
      },
    );

    const payment = this.paymentRepository.create({
      subscription: savedSubscription,
      user: subscription.user,
      provider: providerName,
      amount: priceCalculation.finalPrice,
      currency: 'USD',
      status: paymentResult.success ? PaymentStatus.SUCCESS : PaymentStatus.PENDING,
      transactionId: paymentResult.transactionId || `pending_${Date.now()}`,
    });

    const savedPayment = await this.paymentRepository.save(payment);

    this.logger.log(`Renewed subscription ${savedSubscription.id}`);

    return {
      subscription: savedSubscription,
      payment: savedPayment,
    };
  }
}
