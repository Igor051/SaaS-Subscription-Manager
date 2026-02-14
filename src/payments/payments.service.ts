import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { PaymentProvidersService } from '../payment-providers/payment-providers.service';
import { PaymentStatus } from '../common/enums';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly paymentProvidersService: PaymentProvidersService,
  ) {}

  /**
   * Get all payments for a user
   */
  async findAllForUser(userId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { user: { id: userId } },
      relations: ['subscription', 'subscription.plan'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get payment by ID
   */
  async findById(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['subscription', 'subscription.plan', 'user'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    return payment;
  }

  /**
   * Process a payment (confirm pending payment)
   */
  async processPayment(id: string, userId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['user'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    const result = await this.paymentProvidersService.processPayment(
      payment.user.region,
      payment.transactionId,
    );

    if (result.success) {
      payment.status = PaymentStatus.SUCCESS;
      return this.paymentRepository.save(payment);
    }

    return payment;
  }

  /**
   * Refund a payment
   */
  async refundPayment(id: string, userId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['user'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    const result = await this.paymentProvidersService.refundPayment(
      payment.user.region,
      payment.transactionId,
    );

    if (result.success) {
      payment.status = PaymentStatus.REFUNDED;
      return this.paymentRepository.save(payment);
    }

    return payment;
  }

  /**
   * Get payment history for a subscription
   */
  async findBySubscription(subscriptionId: string, userId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { 
        subscription: { id: subscriptionId },
        user: { id: userId },
      },
      relations: ['subscription', 'subscription.plan'],
      order: { createdAt: 'DESC' },
    });
  }
}
