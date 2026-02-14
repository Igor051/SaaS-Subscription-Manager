import { Controller, Get, Post, Put, Delete, Body, Param, ParseUUIDPipe, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('subscriptions')
@UseGuards(AuthGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  async findAll(@Request() req) {
    return this.subscriptionsService.findAllForUser(req.user.id);
  }

  @Get('active')
  async getActive(@Request() req) {
    return this.subscriptionsService.getActiveSubscription(req.user.id);
  }

  @Post('calculate-price')
  async calculatePrice(@Request() req, @Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.calculatePrice(req.user.id, dto);
  }

  @Post()
  async create(@Request() req, @Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.createSubscription(req.user.id, dto);
  }

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    const subscription = await this.subscriptionsService.findById(id);
    // Ensure user owns this subscription
    if (subscription.user.id !== req.user.id) {
      throw new Error('Unauthorized access to this subscription');
    }
    return subscription;
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req,
    @Body() dto: Partial<CreateSubscriptionDto>,
  ) {
    return this.subscriptionsService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  async cancel(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.subscriptionsService.cancel(id, req.user.id);
  }

  @Post(':id/renew')
  async renew(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.subscriptionsService.renew(id, req.user.id);
  }
}
