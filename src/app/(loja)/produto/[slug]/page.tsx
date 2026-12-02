import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { displayPrice, formatPrice, hasPrice } from "@/lib/format";
import { ProductGallery } from "@/components/product-gallery";
import { ProductGrid, discountPercent } from "@/components/product-card";
import { WhatsappButton, WhatsappIcon } from "@/components/whatsapp-button";
import { AddToCart } from "@/components/cart-ui";
import { ProductSkeleton } from "@/components/skeletons";

export async function generateStaticParams() {
  const products = await getProducts();
  const params = products.map((p) => ({ slug: p.slug }));
  // Cache Components exige pelo menos um parâmetro no build (banco vazio)
  return params.length ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado", robots: { index: false } };
  const description =
    (product.description || (hasPrice(product.price_cents) ? `${product.name} por ${formatPrice(product.price_cents)}. Peça pelo WhatsApp.` : `${product.name}. Consulte o preço pelo WhatsApp.`)).slice(0, 160);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/produto/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      url: `/produto/${product.slug}`,
      // Sem foto, fica a imagem padrão da marca
      ...(product.images[0] ? { images: [product.images[0]] } : {}),
    },
  };
}

/** Dados estruturados para o Google mostrar preço e disponibilidade. */
function productJsonLd(p: NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || undefined,
    // Fotos de public/ vêm como caminho relativo: o Google pede URL completa
    image: p.images.length ? p.images.map((u) => new URL(u, siteConfig.url).href) : undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    // Sem preço (sob consulta) não declaramos oferta: o Google exige um preço válido
    offers: !hasPrice(p.price_cents) ? undefined : {
      "@type": "Offer",
      url: `${siteConfig.url}/produto/${p.slug}`,
      priceCurrency: "BRL",
      price: (p.price_cents / 100).toFixed(2),
      availability: p.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  // Escapa "<" para o texto do produto nunca fechar a tag <script>
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * O `params` só é lido dentro do Suspense: a navegação mostra o esqueleto na
 * hora e o produto entra em seguida (evita o alerta instant-shell-url-data).
 */
export default function ProductPage({ params }: PageProps<"/produto/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/produto/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const off = discountPercent(product);
  const related = product.category_slug
    ? (await getProducts({ category: product.category_slug })).filter((p) => p.id !== product.id).slice(0, 4)
    : [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd(product) }} />
      <nav className="py-4 text-sm text-soft" aria-label="Você está em">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-accent hover:underline">Início</Link></li>
          {product.category_slug && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden>/</span>
              <Link href={`/categoria/${product.category_slug}`} className="hover:text-accent hover:underline">{product.category_name}</Link>
            </li>
          )}
          <li className="flex min-w-0 items-center gap-1.5">
            <span aria-hidden>/</span>
            <span aria-current="page" className="truncate text-foreground">{product.name}</span>
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductGallery images={product.images} name={product.name} muted={!product.in_stock} />

        <div className="md:sticky md:top-36 md:self-start">
          {product.brand && <p className="text-xs uppercase tracking-wider text-soft">{product.brand}</p>}
          <h1 className="mt-1 font-display text-3xl leading-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            {hasPrice(product.price_cents) ? (
              <span className="text-2xl font-semibold">{formatPrice(product.price_cents)}</span>
            ) : (
              <span className="text-lg text-soft">{displayPrice(product.price_cents)}</span>
            )}
            {off > 0 && (
              <>
                <span className="text-soft line-through"><span className="sr-only">de </span>{formatPrice(product.compare_at_price_cents!)}</span>
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">-{off}%</span>
              </>
            )}
          </div>
          <p className={`mt-2 text-sm ${product.in_stock ? "text-whatsapp-strong" : "text-soft"}`}>
            {product.in_stock ? "Disponível" : "Esgotado no momento"}
          </p>

          <div className="mt-8">
            {product.in_stock && (
              <>
                <AddToCart slug={product.slug} name={product.name} />
                <p className="mb-3 text-center text-xs text-soft">ou, se for só este:</p>
              </>
            )}
            <WhatsappButton slug={product.slug} inStock={product.in_stock} />
            <p className="mt-3 text-center text-xs leading-relaxed text-soft">
              {product.in_stock
                ? "Na sacola você junta vários produtos e envia tudo numa mensagem só. Pagamento e entrega a gente combina na conversa."
                : "Abre o WhatsApp pedindo para avisar quando o produto voltar."}{" "}
              <Link href="/ajuda" className="font-medium text-accent underline-offset-2 hover:underline">Como funciona?</Link>
            </p>
          </div>

          {product.description && (
            <div className="mt-10 border-t border-line pt-6">
              <h2 className="mb-2 font-display text-lg">Sobre o produto</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-soft">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-20">
          <h2 id="relacionados" className="mb-6 font-display text-2xl">Combina com você também</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Barra fixa no celular: preço e botão sempre à mão */}
      <div
        data-buy-bar
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 px-4 pt-3 backdrop-blur md:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-soft">{product.name}</p>
            <p className={hasPrice(product.price_cents) ? "font-semibold" : "text-sm text-soft"}>{displayPrice(product.price_cents)}</p>
          </div>
          {product.in_stock ? (
            <div className="flex shrink-0 items-center gap-2">
              <AddToCart slug={product.slug} name={product.name} compact />
              <a
                href={`/api/whatsapp?produto=${encodeURIComponent(product.slug)}`}
                target="_blank"
                rel="nofollow noopener noreferrer"
                aria-label="Pedir só este pelo WhatsApp (abre em nova aba)"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-whatsapp text-white transition hover:bg-whatsapp-strong active:scale-95"
              >
                <WhatsappIcon className="h-5 w-5" />
              </a>
            </div>
          ) : (
            <div className="w-auto shrink-0">
              <WhatsappButton slug={product.slug} inStock={false} compact />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
