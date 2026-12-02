/**
 * Sacola de compras. Fica só no navegador da cliente (localStorage) e guarda
 * apenas o produto (slug) e a quantidade. Preço, nome e disponibilidade são
 * sempre buscados de novo no servidor: o navegador nunca define valores.
 */
export const CART_MAX_ITEMS = 20;
export const CART_MAX_QTY = 20;

export type CartLine = { slug: string; qty: number };

const SLUG = /^[a-z0-9-]{1,80}$/;

/** Limpa qualquer coisa que venha do navegador ou da URL. */
export function sanitizeCart(input: unknown): CartLine[] {
  if (!Array.isArray(input)) return [];
  const merged = new Map<string, number>();
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const { slug, qty } = item as { slug?: unknown; qty?: unknown };
    if (typeof slug !== "string" || !SLUG.test(slug)) continue;
    const n = Math.floor(Number(qty));
    if (!Number.isFinite(n) || n < 1) continue;
    merged.set(slug, Math.min(CART_MAX_QTY, (merged.get(slug) ?? 0) + n));
    if (merged.size >= CART_MAX_ITEMS) break;
  }
  return [...merged].map(([slug, qty]) => ({ slug, qty }));
}

/** Formato curto para a URL do WhatsApp: "slug:2,outro-slug:1" */
export function encodeCart(lines: CartLine[]): string {
  return lines.map((l) => `${l.slug}:${l.qty}`).join(",");
}

export function decodeCart(param: string | null): CartLine[] {
  if (!param || param.length > 2000) return [];
  return sanitizeCart(
    param.split(",").map((part) => {
      const [slug, qty] = part.split(":");
      return { slug, qty };
    }),
  );
}
