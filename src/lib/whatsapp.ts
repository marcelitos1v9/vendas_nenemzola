import "server-only";
import { describePaymentMethods, siteConfig } from "@/config/site";
import type { PricedLine } from "@/lib/cart-server";
import { formatPrice, hasPrice } from "@/lib/format";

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
          hasPrice(product.price_cents) ? `Preço: ${formatPrice(product.price_cents)}` : `Qual o valor?`,
          link,
        ].join("\n");

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Uma mensagem só com todos os itens da sacola, quantidades e total (preços do servidor). */
export function buildCartWhatsappUrl(lines: PricedLine[], totalCents: number) {
  const number = getWhatsappNumber();
  if (!number || lines.length === 0) return null;

  const items = lines.map(({ product, qty, lineTotalCents }) =>
    !hasPrice(product.price_cents)
      ? `• ${qty}x *${product.name}* (preço a consultar)`
      : qty > 1
      ? `• ${qty}x *${product.name}* (${formatPrice(product.price_cents)} cada) = ${formatPrice(lineTotalCents)}`
      : `• 1x *${product.name}* = ${formatPrice(lineTotalCents)}`,
  );
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const text = [
    `Oi! Montei minha sacola no catálogo da ${siteConfig.shortName}:`,
    ``,
    ...items,
    ``,
    lines.some((l) => !hasPrice(l.product.price_cents))
      ? totalCents > 0
        ? `*Total: ${formatPrice(totalCents)} + itens a consultar* (${count} ${count === 1 ? "item" : "itens"})`
        : `*${count} ${count === 1 ? "item" : "itens"}*: me passa os valores?`
      : `*Total: ${formatPrice(totalCents)}* (${count} ${count === 1 ? "item" : "itens"})`,
    `Pagamento: ${describePaymentMethods(siteConfig.paymentMethods)}`,
    ``,
    `Pode confirmar pra mim?`,
  ].join("\n");

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
