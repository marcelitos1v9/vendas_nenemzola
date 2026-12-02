import "server-only";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

/** Número só com dígitos, com DDI. Ex.: 5511999999999 */
export function getWhatsappNumber(): string | null {
  const raw = process.env.WHATSAPP_NUMBER?.replace(/\D/g, "") ?? "";
  return /^\d{12,13}$/.test(raw) ? raw : null;
}

export function buildWhatsappUrl(product?: {
  name: string;
  price_cents: number;
  slug: string;
  in_stock?: boolean;
}) {
  const number = getWhatsappNumber();
  if (!number) return null;

  // Tom de voz do manual: próximo, frases curtas, sem pressão
  const link = product ? `${siteConfig.url}/produto/${product.slug}` : "";
  const text = !product
    ? `Oi! Vim pelo catálogo da ${siteConfig.shortName} e queria tirar uma dúvida.`
    : product.in_stock === false
      ? [
          `Oi! Vi no catálogo da ${siteConfig.shortName} que este produto está esgotado:`,
          ``,
          `*${product.name}*`,
          link,
          ``,
          `Me avisa quando chegar?`,
        ].join("\n")
      : [
          `Oi! Vi no catálogo da ${siteConfig.shortName} e gostei deste produto:`,
          ``,
          `*${product.name}*`,
          `Preço: ${formatPrice(product.price_cents)}`,
          link,
        ].join("\n");

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
