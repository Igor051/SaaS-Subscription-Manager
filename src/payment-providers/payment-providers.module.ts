import { Module } from '@nestjs/common';
import { PaymentProvidersService } from './payment-providers.service';
import { PaymentProviderFactory } from './payment-provider.factory';
import { MonobankProvider } from './providers/monobank.provider';
import { PixProvider } from './providers/pix.provider';
import { StripeProvider } from './providers/stripe.provider';

@Module({
  providers: [
    PaymentProvidersService,
    PaymentProviderFactory,
    MonobankProvider,
    PixProvider,
    StripeProvider,
  ],
  exports: [
    PaymentProvidersService,
    PaymentProviderFactory,
    MonobankProvider,
    PixProvider,
    StripeProvider,
  ],
})
export class PaymentProvidersModule {}
