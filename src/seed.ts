import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { User } from './users/entities/user.entity';
import { Plan } from './plans/entities/plan.entity';
import { PromoCode } from './promo-codes/entities/promo-code.entity';
import { PlanType, DiscountType, Region } from './common/enums';
import * as bcrypt from 'bcrypt';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('🌱 Starting database seed...');

  try {
    // Seed Plans
    console.log('📦 Seeding Plans...');
    const plansData = [
      {
        name: 'Starter',
        type: PlanType.STARTER,
        basePrice: 29.99,
        pricePerSeat: null,
        includedApiCalls: 1000,
      },
      {
        name: 'Professional',
        type: PlanType.PROFESSIONAL,
        basePrice: 99.49,
        pricePerSeat: 15.75,
        includedApiCalls: 10000,
      },
      {
        name: 'Enterprise',
        type: PlanType.ENTERPRISE,
        basePrice: 299.90,
        pricePerSeat: 12.30,
        includedApiCalls: 100000,
      },
    ];

    for (const planData of plansData) {
      const existingPlan = await dataSource.getRepository(Plan).findOne({
        where: { type: planData.type },
      });

      if (!existingPlan) {
        const plan = dataSource.getRepository(Plan).create(planData);
        await dataSource.getRepository(Plan).save(plan);
        console.log(`  ✅ Created plan: ${planData.name}`);
      } else {
        console.log(`  ⏭️  Plan already exists: ${planData.name}`);
      }
    }

    // Seed Promo Codes
    console.log('🏷️  Seeding Promo Codes...');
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
    ];

    for (const promoData of promoCodesData) {
      const existingPromo = await dataSource.getRepository(PromoCode).findOne({
        where: { code: promoData.code },
      });

      if (!existingPromo) {
        const promo = dataSource.getRepository(PromoCode).create(promoData);
        await dataSource.getRepository(PromoCode).save(promo);
        console.log(`  ✅ Created promo code: ${promoData.code}`);
      } else {
        console.log(`  ⏭️  Promo code already exists: ${promoData.code}`);
      }
    }

    // Seed Test Users
    console.log('👤 Seeding Test Users...');
    const usersData = [
      {
        email: 'test-ua@example.com',
        password: 'password123',
        region: Region.UA,
      },
      {
        email: 'test-br@example.com',
        password: 'password123',
        region: Region.BR,
      },
      {
        email: 'test-other@example.com',
        password: 'password123',
        region: Region.OTHER,
      },
    ];

    for (const userData of usersData) {
      const existingUser = await dataSource.getRepository(User).findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = dataSource.getRepository(User).create({
          ...userData,
          password: hashedPassword,
          isActive: true,
        });
        await dataSource.getRepository(User).save(user);
        console.log(`  ✅ Created user: ${userData.email} (region: ${userData.region})`);
      } else {
        console.log(`  ⏭️  User already exists: ${userData.email}`);
      }
    }

    console.log('\n✅ Seed completed successfully!');

  } catch (error) {
    console.error('❌ Seed failed:', error);
  } finally {
    await app.close();
  }
}

seed();
