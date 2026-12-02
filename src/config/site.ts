export type PaymentMethod = "pix" | "cartao";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  pix: "Pix",
  cartao: "cartão",
};

function parsePaymentMethods(raw?: string): PaymentMethod[] {
  const list = (raw || "pix")
    .split(",")
    .map((m) => m.trim().toLowerCase())
    .filter((m): m is PaymentMethod => m in paymentMethodLabels);
  return list.length ? [...new Set(list)] : ["pix"];
}

/** "Pix", "Pix ou cartão" */
export function describePaymentMethods(methods: PaymentMethod[]) {
  const names = methods.map((m) => paymentMethodLabels[m]);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} ou ${names.at(-1)}` : names[0];
}

/**
 * Configuração da loja. Troque os valores pelas variáveis de ambiente
 * (arquivo .env.local) sem precisar mexer no código.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Zola Beauty",
  /** Nome curto, como a marca fala de si mesma ("Oi, aqui é a Zola") */
  shortName: "Zola",
  tagline:
    process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Beleza que combina com você",
  /** Assinatura em itálico do manual de marca */
  signature: "Beleza escolhida com carinho",
  description:
    "Perfumes, skincare, maquiagem e corpo e banho escolhidos a dedo. Escolha o produto no catálogo e finalize com a gente pelo WhatsApp, de pessoa para pessoa.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  instagram: ((ig) => (/^[A-Za-z0-9._]{1,30}$/.test(ig) ? ig : ""))(
    (process.env.NEXT_PUBLIC_INSTAGRAM || "").replace(/^@/, ""),
  ),
  /**
   * Como o cliente compra:
   * - "whatsapp": botão abre o WhatsApp com o produto (fase 1)
   * - "direct": carrinho e pagamento no site (fase 2)
   */
  /**
   * Formas de pagamento aceitas, separadas por vírgula: "pix", "cartao".
   * Hoje só Pix (combinado no WhatsApp). Quando a venda direta for ligada,
   * o checkout usa esta mesma lista para oferecer as opções.
   */
  paymentMethods: parsePaymentMethods(process.env.NEXT_PUBLIC_PAYMENT_METHODS),
  checkoutMode: (process.env.NEXT_PUBLIC_CHECKOUT_MODE === "direct"
    ? "direct"
    : "whatsapp") as "whatsapp" | "direct",
};
