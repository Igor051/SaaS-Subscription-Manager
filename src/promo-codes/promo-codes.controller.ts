import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { PromoCodesService } from './promo-codes.service';
import { ValidateCodeDto } from './dto/validate-code.dto';

@Controller('promo-codes')
export class PromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Get()
  async findAll(@Query('active') active?: string) {
    if (active === 'true') {
      return this.promoCodesService.findActive();
    }
    return this.promoCodesService.findAll();
  }

  @Post('validate')
  async validate(@Body() validateCodeDto: ValidateCodeDto) {
    const promo = await this.promoCodesService.validate(validateCodeDto.code);
    return {
      valid: true,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: Number(promo.discountValue),
      expiresAt: promo.expiresAt,
      usageLimit: promo.usageLimit,
      usedCount: promo.usedCount,
    };
  }

  @Get(':code')
  async findByCode(@Param('code') code: string) {
    return this.promoCodesService.findByCode(code);
  }
}
