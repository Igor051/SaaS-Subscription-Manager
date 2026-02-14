import { Injectable, Logger } from '@nestjs/common';
import { IPaymentProvider, PaymentResult, CreatePaymentDto } from '../interfaces/payment-provider.interface';
import { PaymentProvider } from '../../common/enums';

@Injectable()
export class MonobankProvider implements IPaymentProvider {
  readonly provider: PaymentProvider = PaymentProvider.MONOBANK;
  private readonly logger = new Logger(MonobankProvider.name);

  async createPayment(dto: CreatePaymentDto): Promise<PaymentResult> {
    this.logger.log(`Creating Monobank payment for amount: ${dto.amount}`);
    
    // Mock implementation - simulate successful payment creation
    const transactionId = `mono_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      success: true,
      transactionId,
      message: 'Monobank payment created successfully',
    };
  }

  async processPayment(transactionId: string): Promise<PaymentResult> {
    this.logger.log(`Processing Monobank payment: ${transactionId}`);
    
    // Mock implementation - simulate successful payment processing
    return {
      success: true,
      transactionId,
      message: 'Monobank payment processed successfully',
    };
  }

  async refundPayment(transactionId: string): Promise<PaymentResult> {
    this.logger.log(`Refunding Monobank payment: ${transactionId}`);
    
    // Mock implementation - simulate successful refund
    return {
      success: true,
      transactionId,
      message: 'Monobank refund processed successfully',
    };
  }
}
