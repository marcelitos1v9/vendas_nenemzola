import Link from "next/link";
import { formatPrice, hasPrice, PRICE_ON_REQUEST } from "@/lib/format";
import type { CatalogProduct } from "@/lib/types";
import { ProductImage } from "./product-image";

export function discountPercent(p: CatalogProduct) {
  if (!hasPrice(p.price_cents) || !p.compare_at_price_cents || p.compare_at_price_cents <= p.price_cents) return 0;
  return Math.round((1 - p.price_cents / p.compare_at_price_cents) * 100);
}

export function ProductCard({ product, priority, tour }: { product: CatalogProduct; priority?: boolean; tour?: boolean }) {
  const off = discountPercent(product);
  return (
    <Link
      href={`/produto/${product.slug}`}
      data-tour={tour ? "produto" : undefined}
      className="group flex flex-col rounded-2xl outline-offset-4"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted ring-1 ring-line/60 transition group-hover:shadow-lg group-hover:shadow-accent/10 group-hover:ring-accent/30">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          priority={priority}
          muted={!product.in_stock}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
          {off > 0 && product.in_stock && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-white">-{off}%</span>
          )}
          {!product.in_stock && (
            <span className="rounded-full bg-foreground/80 px-2.5 py-1 text-xs font-medium text-white">Esgotado</span>
          )}
        </div>
        <span
          aria-hidden
          className="absolute inset-x-3 bottom-3 hidden translate-y-2 rounded-full bg-background/95 py-2 text-center text-xs font-medium text-accent opacity-0 shadow-sm transition group-hover:translate-y-0 group-hover:opacity-100 sm:block"
        >
          Ver detalhes
        </span>
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        {product.brand && <p className="text-xs uppercase tracking-wider text-soft">{product.brand}</p>}
        <h3 className="line-clamp-2 font-display text-[15px] leading-snug transition-colors group-hover:text-accent">{product.name}</h3>
        <p className="flex flex-wrap items-baseline gap-x-2">
          {hasPrice(product.price_cents) ? (
            <span className="font-semibold">{formatPrice(product.price_cents)}</span>
          ) : (
            <span className="text-sm text-soft">{PRICE_ON_REQUEST}</span>
          )}
          {off > 0 && (
            <span className="text-xs text-soft line-through">
              <span className="sr-only">de </span>
              {formatPrice(product.compare_at_price_cents!)}
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}

export function ProductGrid({
  products,
  empty,
  tourFirst,
}: {
  products: CatalogProduct[];
  empty?: React.ReactNode;
  /** Marca o primeiro card como alvo do tour de boas-vindas */
  tourFirst?: boolean;
}) {
  if (products.length === 0) {
    return (
      empty ?? (
        <EmptyState
          title="Nada por aqui ainda"
          text="Estamos separando novidades. Enquanto isso, veja os outros produtos ou chame a gente no WhatsApp."
        />
      )
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} tour={tourFirst && i === 0} />
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-14 text-center">
      <div aria-hidden className="mb-4 h-14 w-11 rounded-t-full bg-accent-soft" />
      <p className="font-display text-xl">{title}</p>
      <p className="mt-2 max-w-sm text-sm text-soft">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {children ?? (
          <Link href="/" className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-strong">
            Ver todos os produtos
          </Link>
        )}
      </div>
    </div>
  );
}
