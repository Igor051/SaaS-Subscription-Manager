import { Injectable, Inject, Logger, forwardRef } from '@nestjs/common';
import { IPaymentProvider } from './interfaces/payment-provider.interface';
import { PaymentProvider, Region } from '../common/enums';
import { MonobankProvider } from './providers/monobank.provider';
import { PixProvider } from './providers/pix.provider';
import { StripeProvider } from './providers/stripe.provider';

@Injectable()
export class PaymentProviderFactory {
  private readonly logger = new Logger(PaymentProviderFactory.name);
  
  // Map-based provider resolution for better performance and type safety
  private readonly regionToProviderMap: Map<Region, IPaymentProvider>;
  private readonly providerTypeMap: Map<PaymentProvider, IPaymentProvider>;

  constructor(
    @Inject(forwardRef(() => MonobankProvider))
    private readonly monobankProvider: MonobankProvider,
    @Inject(forwardRef(() => PixProvider))
    private readonly pixProvider: PixProvider,
    @Inject(forwardRef(() => StripeProvider))
    private readonly stripeProvider: StripeProvider,
  ) {
    this.regionToProviderMap = new Map<Region, IPaymentProvider>([
      [Region.UA, this.monobankProvider],
      [Region.BR, this.pixProvider],
      [Region.OTHER, this.stripeProvider],
    ]);
    
    this.providerTypeMap = new Map<PaymentProvider, IPaymentProvider>([
      [PaymentProvider.MONOBANK, this.monobankProvider],
      [PaymentProvider.PIX, this.pixProvider],
      [PaymentProvider.STRIPE, this.stripeProvider],
    ]);
  }

  /**
   * Get the appropriate payment provider based on the user's region
   * 
   * Region mapping:
   * - UA (Ukraine) -> Monobank
   * - BR (Brazil) -> PIX
   * - All other regions -> Stripe
   */
  getProviderByRegion(region: Region): IPaymentProvider {
    this.logger.log(`Resolving payment provider for region: ${region}`);

    const provider = this.regionToProviderMap.get(region);
    
    if (provider) {
      this.logger.debug(`Using ${provider.provider} provider for ${region} region`);
      return provider;
    }

    // Fallback for unknown regions
    this.logger.debug(`Unknown region ${region}, using Stripe as default`);
    return this.stripeProvider;
  }

  /**
   * Get provider by explicit payment provider type
   */
  getProviderByType(provider: PaymentProvider): IPaymentProvider {
    this.logger.log(`Resolving payment provider by type: ${provider}`);

    const resolvedProvider = this.providerTypeMap.get(provider);
    
    if (resolvedProvider) {
      return resolvedProvider;
    }

    // Fallback for unknown provider types
    this.logger.warn(`Unknown provider type ${provider}, using Stripe as default`);
    return this.stripeProvider;
  }

  /**
   * Get all available providers (useful for testing)
   */
  getAllProviders(): IPaymentProvider[] {
    return [this.monobankProvider, this.pixProvider, this.stripeProvider];
  }

  /**
   * Get the default provider (Stripe for OTHER regions)
   */
  getDefaultProvider(): IPaymentProvider {
    return this.stripeProvider;
  }
}
