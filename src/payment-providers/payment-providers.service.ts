import { Injectable, Logger, forwardRef } from '@nestjs/common';
import { PaymentProviderFactory } from './payment-provider.factory';
import { IPaymentProvider, CreatePaymentDto, PaymentResult } from './interfaces/payment-provider.interface';
import { Region, PaymentProvider } from '../common/enums';

@Injectable()
export class PaymentProvidersService {
  private readonly logger = new Logger(PaymentProvidersService.name);

  constructor(
    private readonly providerFactory: PaymentProviderFactory,
  ) {}

  /**
   * Get the appropriate payment provider based on user's region
   */
  getProviderForRegion(region: Region): IPaymentProvider {
    return this.providerFactory.getProviderByRegion(region);
  }

  /**
   * Get provider by explicit type
   */
  getProviderByType(provider: PaymentProvider): IPaymentProvider {
    return this.providerFactory.getProviderByType(provider);
  }

  /**
   * Create a payment using the provider for the given region
   */
  async createPayment(
    region: Region,
    dto: CreatePaymentDto,
  ): Promise<PaymentResult> {
    const provider = this.getProviderForRegion(region);
    this.logger.log(
      `Creating payment with ${provider.provider} provider for region ${region}`,
    );
    return provider.createPayment(dto);
  }

  /**
   * Process a payment (e.g., confirm a pending payment)
   */
  async processPayment(
    region: Region,
    transactionId: string,
  ): Promise<PaymentResult> {
    const provider = this.getProviderForRegion(region);
    return provider.processPayment(transactionId);
  }

  /**
   * Process refund
   */
  async refundPayment(
    region: Region,
    transactionId: string,
  ): Promise<PaymentResult> {
    const provider = this.getProviderForRegion(region);
    return provider.refundPayment(transactionId);
  }

  /**
   * Get provider name for a region (for display purposes)
   */
  getProviderName(region: Region): PaymentProvider {
    const provider = this.getProviderForRegion(region);
    return provider.provider;
  }
}
