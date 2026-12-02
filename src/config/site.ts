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
  checkoutMode: (process.env.NEXT_PUBLIC_CHECKOUT_MODE === "direct"
    ? "direct"
    : "whatsapp") as "whatsapp" | "direct",
};
