import { Controller, Get, Post, Param, ParseUUIDPipe, UseGuards, Request } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('payments')
@UseGuards(AuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * Get all payments for the authenticated user
   */
  @Get()
  async findAll(@Request() req) {
    return this.paymentsService.findAllForUser(req.user.id);
  }

  /**
   * Get payment by ID
   */
  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    const payment = await this.paymentsService.findById(id);
    // Ensure user owns this payment
    if (payment.user.id !== req.user.id) {
      throw new Error('Unauthorized access to this payment');
    }
    return payment;
  }

  /**
   * Get payment history for a subscription
   */
  @Get('subscription/:subscriptionId')
  async findBySubscription(
    @Param('subscriptionId', ParseUUIDPipe) subscriptionId: string,
    @Request() req,
  ) {
    return this.paymentsService.findBySubscription(subscriptionId, req.user.id);
  }
}
