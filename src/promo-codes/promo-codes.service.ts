import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromoCode } from './entities/promo-code.entity';
import { DiscountType } from '../common/enums';

@Injectable()
export class PromoCodesService implements OnModuleInit {
  private readonly logger = new Logger(PromoCodesService.name);

  constructor(
    @InjectRepository(PromoCode)
    private readonly promoCodeRepository: Repository<PromoCode>,
  ) {}

  async onModuleInit() {
    await this.seedPromoCodes();
  }

  async seedPromoCodes(): Promise<void> {
    const promoCodesData = [
      {
        code: 'WELCOME20',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 20,
        isActive: true,
        usageLimit: 100,
      },
      {
        code: 'SAVE50',
        discountType: DiscountType.FIXED,
        discountValue: 50,
        isActive: true,
        usageLimit: 50,
      },
      {
        code: 'VIP30',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 30,
        isActive: true,
        usageLimit: 20,
        expiresAt: new Date('2026-12-31'),
      },
      {
        code: 'EXPIRED10',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        isActive: true,
        expiresAt: new Date('2025-01-01'),
      },
      {
        code: 'DEACTIVATED',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 15,
        isActive: false,
        usageLimit: 100,
      },
    ];

    for (const promoData of promoCodesData) {
      const existingPromo = await this.promoCodeRepository.findOne({
        where: { code: promoData.code },
      });

      if (!existingPromo) {
        const promo = this.promoCodeRepository.create(promoData);
        await this.promoCodeRepository.save(promo);
        this.logger.log(`Created promo code: ${promoData.code}`);
      }
    }

    this.logger.log('Promo codes seeding completed');
  }

  async findAll(): Promise<PromoCode[]> {
    return this.promoCodeRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findActive(): Promise<PromoCode[]> {
    return this.promoCodeRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async validate(code: string): Promise<PromoCode> {
    const promo = await this.promoCodeRepository.findOne({
      where: { code: code.toUpperCase() },
    });

    if (!promo) {
      throw new NotFoundException(`Promo code not found: ${code}`);
    }

    if (!promo.isActive) {
      throw new NotFoundException(`Promo code is inactive: ${code}`);
    }

    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      throw new NotFoundException(`Promo code has expired: ${code}`);
    }

    if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
      throw new NotFoundException(`Promo code usage limit reached: ${code}`);
    }

    return promo;
  }

  async findByCode(code: string): Promise<PromoCode> {
    const promo = await this.promoCodeRepository.findOne({
      where: { code: code.toUpperCase() },
    });

    if (!promo) {
      throw new NotFoundException(`Promo code not found: ${code}`);
    }

    return promo;
  }

  async incrementUsage(code: string): Promise<void> {
    await this.promoCodeRepository.increment({ code: code.toUpperCase() }, 'usedCount', 1);
  }
}
