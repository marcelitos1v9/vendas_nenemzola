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
}) {
  const number = getWhatsappNumber();
  if (!number) return null;

  const text = product
    ? [
        `Olá! Vi no catálogo e tenho interesse neste produto:`,
        ``,
        `*${product.name}*`,
        `Preço: ${formatPrice(product.price_cents)}`,
        `${siteConfig.url}/produto/${product.slug}`,
      ].join("\n")
    : `Olá! Vim pelo catálogo da ${siteConfig.name} e queria tirar uma dúvida.`;

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
