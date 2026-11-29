/**
 * Configuração da loja. Troque os valores pelas variáveis de ambiente
 * (arquivo .env.local) sem precisar mexer no código.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Nome da Marca",
  tagline:
    process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Beleza que combina com você",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM || "",
  /**
   * Como o cliente compra:
   * - "whatsapp": botão abre o WhatsApp com o produto (fase 1)
   * - "direct": carrinho e pagamento no site (fase 2)
   */
  checkoutMode: (process.env.NEXT_PUBLIC_CHECKOUT_MODE === "direct"
    ? "direct"
    : "whatsapp") as "whatsapp" | "direct",
};
