import { PaymentProvider } from '../../common/enums';

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  message?: string;
}

export interface CreatePaymentDto {
  amount: number;
  currency?: string;
  description?: string;
  customerEmail?: string;
}

export interface IPaymentProvider {
  readonly provider: PaymentProvider;
  createPayment(dto: CreatePaymentDto): Promise<PaymentResult>;
  processPayment(transactionId: string): Promise<PaymentResult>;
  refundPayment(transactionId: string): Promise<PaymentResult>;
}
