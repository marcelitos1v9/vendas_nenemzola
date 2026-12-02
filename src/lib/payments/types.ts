/**
 * Fase 2: pagamento direto no site.
 * Cada provedor (Mercado Pago, Stripe, Pagar.me...) implementa esta
 * interface. O resto do sistema não precisa saber qual está em uso.
 */
import type { PaymentMethod } from "@/config/site";

export type CheckoutItem = { productId: string; quantity: number };

export type CreatePaymentInput = {
  orderId: string;
  amountCents: number;
  description: string;
  customer: { name: string; email?: string; phone?: string };
  /** Só as formas ligadas em NEXT_PUBLIC_PAYMENT_METHODS */
  method: PaymentMethod;
  returnUrl: string;
};

export type CreatePaymentResult = {
  providerPaymentId: string;
  /** URL para onde mandar a cliente pagar (checkout do provedor) */
  redirectUrl?: string;
  /** Pix copia-e-cola e QR code, quando houver */
  pixCode?: string;
  pixQrCodeBase64?: string;
};

export type WebhookEvent = {
  providerPaymentId: string;
  status: "approved" | "refused" | "refunded" | "cancelled" | "pending";
  raw: unknown;
};

export interface PaymentProvider {
  readonly name: string;
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  /** Deve validar a assinatura do webhook antes de confiar no conteúdo */
  parseWebhook(request: Request): Promise<WebhookEvent | null>;
}
