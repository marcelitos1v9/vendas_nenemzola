const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatPrice(cents: number) {
  return brl.format(cents / 100);
}

/**
 * Produto com preço 0 = "preço sob consulta" (primeira versão do catálogo,
 * só vitrine). A loja mostra o texto abaixo e o valor é combinado no WhatsApp.
 */
export const PRICE_ON_REQUEST = "Consulte no WhatsApp";

export function hasPrice(cents: number) {
  return cents > 0;
}

/** Preço formatado ou o aviso de "sob consulta". */
export function displayPrice(cents: number) {
  return hasPrice(cents) ? formatPrice(cents) : PRICE_ON_REQUEST;
}

/** "49,90" ou "49.90" -> 4990 */
export function parsePriceToCents(value: string): number | null {
  const clean = value.trim().replace(/[R$\s]/g, "");
  if (!/^\d{1,7}([.,]\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean.replace(",", ".")) * 100);
}

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
