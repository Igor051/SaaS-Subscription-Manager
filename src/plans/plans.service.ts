import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from './entities/plan.entity';
import { PlanType } from '../common/enums';

@Injectable()
export class PlansService implements OnModuleInit {
  private readonly logger = new Logger(PlansService.name);

  constructor(
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
  ) {}

  async onModuleInit() {
    await this.seedPlans();
  }

  async seedPlans(): Promise<void> {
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
      const existingPlan = await this.planRepository.findOne({
        where: { type: planData.type },
      });

      if (!existingPlan) {
        const plan = this.planRepository.create(planData);
        await this.planRepository.save(plan);
        this.logger.log(`Created plan: ${planData.name}`);
      }
    }

    this.logger.log('Plans seeding completed');
  }

  async findAll(): Promise<Plan[]> {
    return this.planRepository.find({
      order: { basePrice: 'ASC' },
    });
  }

  async findByType(type: PlanType): Promise<Plan> {
    const plan = await this.planRepository.findOne({
      where: { type },
    });

    if (!plan) {
      throw new NotFoundException(`Plan not found: ${type}`);
    }

    return plan;
  }

  async findById(id: string): Promise<Plan> {
    const plan = await this.planRepository.findOne({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException(`Plan with ID ${id} not found`);
    }

    return plan;
  }
}
