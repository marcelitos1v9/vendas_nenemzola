import "server-only";
import type { PaymentProvider } from "./types";

/**
 * Escolhe o provedor de pagamento pela variável PAYMENT_PROVIDER.
 * Para ativar a venda direta:
 *  1. crie src/lib/payments/<provedor>.ts implementando PaymentProvider
 *  2. registre aqui
 *  3. crie a rota de webhook em src/app/api/webhooks/<provedor>/route.ts
 *     usando a chave secreta do Supabase (nunca exposta ao navegador)
 *  4. troque NEXT_PUBLIC_CHECKOUT_MODE para "direct"
 */
const providers: Record<string, () => Promise<PaymentProvider>> = {
  // mercadopago: () => import("./mercadopago").then((m) => m.mercadoPago),
};

export async function getPaymentProvider(): Promise<PaymentProvider> {
  const name = process.env.PAYMENT_PROVIDER;
  const load = name ? providers[name] : undefined;
  if (!load) throw new Error("Nenhum provedor de pagamento configurado");
  return load();
}

export type * from "./types";
