import "server-only";
import { getProductBySlug } from "@/lib/catalog";
import type { CatalogProduct } from "@/lib/types";
import type { CartLine } from "@/lib/cart";

export type PricedLine = {
  product: CatalogProduct;
  qty: number;
  lineTotalCents: number;
};

/**
 * Confere a sacola com o catálogo atual: ignora produtos que não existem mais
 * e separa os esgotados. Usado pelo WhatsApp hoje e pelo checkout da fase 2.
 */
export async function priceCart(lines: CartLine[]) {
  const found = await Promise.all(
    lines.map(async (l) => ({ line: l, product: await getProductBySlug(l.slug) })),
  );
  const available: PricedLine[] = [];
  const unavailable: CatalogProduct[] = [];
  for (const { line, product } of found) {
    if (!product) continue;
    if (!product.in_stock) {
      unavailable.push(product);
      continue;
    }
    available.push({ product, qty: line.qty, lineTotalCents: product.price_cents * line.qty });
  }
  const totalCents = available.reduce((sum, l) => sum + l.lineTotalCents, 0);
  return { available, unavailable, totalCents };
}
