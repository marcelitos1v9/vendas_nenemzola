"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { encodeCart } from "@/lib/cart";
import { formatPrice, hasPrice } from "@/lib/format";
import { cart, cartCount, useCart } from "@/components/cart-store";
import { QtyStepper } from "@/components/cart-ui";
import { ProductImage } from "@/components/product-image";
import { EmptyState } from "@/components/product-card";
import { WhatsappIcon } from "@/components/whatsapp-button";
import { CloseIcon } from "@/components/icons";

export type CartProduct = {
  slug: string;
  name: string;
  brand: string | null;
  price_cents: number;
  image: string | null;
  in_stock: boolean;
};

const noop = () => () => {};

export function CartView({ products }: { products: CartProduct[] }) {
  const lines = useCart();
  // A sacola só existe no navegador: espera montar para não piscar "vazia"
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [sent, setSent] = useState(false);

  if (!mounted) {
    return <div role="status" aria-label="Carregando sacola" className="skeleton mt-8 h-40 rounded-3xl" />;
  }

  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const rows = lines.map((l) => ({ ...l, product: bySlug.get(l.slug) }));
  const buyable = rows.filter((r) => r.product?.in_stock);
  const blocked = rows.filter((r) => !r.product?.in_stock);
  const total = buyable.reduce((sum, r) => sum + r.product!.price_cents * r.qty, 0);
  const count = cartCount(buyable);
  // Itens sem preço (sob consulta): o total vira "a combinar" na conversa
  const onRequest = buyable.some((r) => !hasPrice(r.product!.price_cents));
  const totalLabel = onRequest ? (total > 0 ? `${formatPrice(total)} + a consultar` : "a consultar") : formatPrice(total);

  if (rows.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          title={sent ? "Pedido enviado!" : "Sua sacola está vazia"}
          text={
            sent
              ? "Agora é só aguardar nossa resposta no WhatsApp. Obrigada pela compra!"
              : "Toque em Adicionar à sacola na página de um produto para juntar tudo num pedido só."
          }
        />
      </div>
    );
  }

  const href = `/api/whatsapp?sacola=${encodeURIComponent(encodeCart(buyable.map(({ slug, qty }) => ({ slug, qty }))))}`;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <ul className="divide-y divide-line rounded-3xl border border-line bg-surface">
        {rows.map(({ slug, qty, product }) => (
          <li key={slug} className="flex gap-4 p-4 sm:p-5">
            <Link href={`/produto/${slug}`} className="group relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:w-24">
              <ProductImage src={product?.image ?? undefined} alt={product?.name ?? slug} sizes="96px" muted={!product?.in_stock} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  {product?.brand && <p className="text-xs uppercase tracking-wider text-soft">{product.brand}</p>}
                  <Link href={`/produto/${slug}`} className="line-clamp-2 font-display leading-snug hover:text-accent">
                    {product?.name ?? "Produto indisponível"}
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => cart.remove(slug)}
                  aria-label={`Remover ${product?.name ?? "produto"} da sacola`}
                  className="-mr-1 -mt-1 rounded-full p-2 text-soft transition hover:bg-muted hover:text-accent"
                >
                  <CloseIcon />
                </button>
              </div>
              {product?.in_stock ? (
                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <QtyStepper size="sm" value={qty} onChange={(n) => cart.setQty(slug, n)} label={`Quantidade de ${product.name}`} />
                  <div className="text-right">
                    {hasPrice(product.price_cents) ? (
                      <>
                        {qty > 1 && <p className="text-xs text-soft">{formatPrice(product.price_cents)} cada</p>}
                        <p className="font-semibold">{formatPrice(product.price_cents * qty)}</p>
                      </>
                    ) : (
                      <p className="text-sm text-soft">Preço a consultar</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="mt-auto pt-3 text-sm text-accent">
                  {product ? "Esgotado no momento: não vai no pedido." : "Saiu do catálogo: não vai no pedido."}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <aside aria-label="Resumo do pedido" className="rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-36">
        <h2 className="font-display text-xl">Resumo</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-soft">{count === 1 ? "1 item" : `${count} itens`}</dt>
            <dd>{totalLabel}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-soft">Entrega</dt>
            <dd className="text-soft">combinada na conversa</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base">
            <dt className="font-medium">Total</dt>
            <dd className="font-semibold">{totalLabel}</dd>
          </div>
        </dl>

        {buyable.length > 0 ? (
          <a
            href={href}
            target="_blank"
            rel="nofollow noopener noreferrer"
            data-tour="enviar-sacola"
            onClick={() => window.setTimeout(() => setSent(true), 300)}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-medium text-white shadow-sm shadow-whatsapp/30 transition hover:bg-whatsapp-strong active:scale-[0.98]"
          >
            <WhatsappIcon className="h-5 w-5" />
            Enviar pedido pelo WhatsApp
            <span className="sr-only">(abre o WhatsApp em nova aba)</span>
          </a>
        ) : (
          <p className="mt-6 text-sm text-soft">Nenhum produto disponível para enviar.</p>
        )}
        <p className="mt-3 text-center text-xs leading-relaxed text-soft">
          A mensagem vai pronta com os produtos, as quantidades e o total. Nada é cobrado no site.
        </p>

        {sent && (
          <div role="status" className="animate-rise mt-5 rounded-2xl bg-accent-soft p-4 text-sm">
            <p className="font-medium text-accent">Enviou a mensagem?</p>
            <p className="mt-1 text-soft">Se o pedido foi enviado, você pode esvaziar a sacola.</p>
            <button
              type="button"
              onClick={() => cart.clear()}
              className="mt-3 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-strong"
            >
              Esvaziar sacola
            </button>
          </div>
        )}
        {blocked.length > 0 && (
          <p className="mt-4 text-xs text-soft">Itens esgotados ou fora do catálogo ficam na lista, mas não entram no pedido.</p>
        )}
        <Link href="/" className="mt-5 block text-center text-sm font-medium text-accent underline-offset-4 hover:underline">
          Continuar escolhendo
        </Link>
      </aside>
    </div>
  );
}
