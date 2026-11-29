import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { CatalogProduct } from "@/lib/types";
import { ProductImage } from "./product-image";

export function discountPercent(p: CatalogProduct) {
  if (!p.compare_at_price_cents || p.compare_at_price_cents <= p.price_cents) return 0;
  return Math.round((1 - p.price_cents / p.compare_at_price_cents) * 100);
}

export function ProductCard({ product, priority }: { product: CatalogProduct; priority?: boolean }) {
  const off = discountPercent(product);
  return (
    <Link href={`/produto/${product.slug}`} className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          priority={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {off > 0 && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-white">-{off}%</span>
          )}
          {!product.in_stock && (
            <span className="rounded-full bg-foreground/80 px-2.5 py-1 text-xs font-medium text-white">Esgotado</span>
          )}
        </div>
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        {product.brand && <p className="text-xs uppercase tracking-wider text-soft">{product.brand}</p>}
        <h3 className="line-clamp-2 text-sm leading-snug">{product.name}</h3>
        <p className="flex items-baseline gap-2">
          <span className="font-semibold">{formatPrice(product.price_cents)}</span>
          {off > 0 && (
            <span className="text-xs text-soft line-through">{formatPrice(product.compare_at_price_cents!)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: CatalogProduct[] }) {
  if (products.length === 0) {
    return <p className="py-16 text-center text-soft">Nenhum produto por aqui ainda.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
