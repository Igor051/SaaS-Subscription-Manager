import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { PlansService } from './plans.service';
import { PlanType } from '../common/enums';

@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  async findAll() {
    return this.plansService.findAll();
  }

  @Get('type/:type')
  async findByType(@Param('type') type: PlanType) {
    return this.plansService.findByType(type);
  }

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.findById(id);
  }
}
