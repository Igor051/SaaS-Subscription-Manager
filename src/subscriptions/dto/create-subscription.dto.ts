import { IsEnum, IsInt, IsOptional, IsString, Min, Max } from 'class-validator';
import { PlanType, BillingPeriod } from '../../common/enums';

export class CreateSubscriptionDto {
  @IsEnum(PlanType)
  planType: PlanType;

  @IsEnum(BillingPeriod)
  billingPeriod: BillingPeriod = BillingPeriod.MONTHLY;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  seats?: number = 1;

  @IsOptional()
  @IsString()
  promoCode?: string;
}
