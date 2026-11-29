import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/product-image";
import { ProductGrid, discountPercent } from "@/components/product-card";
import { WhatsappButton } from "@/components/whatsapp-button";

export async function generateStaticParams() {
  const products = await getProducts();
  const params = products.map((p) => ({ slug: p.slug }));
  // Cache Components exige pelo menos um parâmetro no build (banco vazio)
  return params.length ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { images: product.images[0] ? [product.images[0]] : [] },
  };
}

export default async function ProductPage({ params }: PageProps<"/produto/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const off = discountPercent(product);
  const related = product.category_slug
    ? (await getProducts({ category: product.category_slug })).filter((p) => p.id !== product.id).slice(0, 4)
    : [];

  return (
    <>
      <nav className="py-4 text-sm text-soft" aria-label="Você está em">
        <Link href="/" className="hover:text-foreground">Início</Link>
        {product.category_slug && (
          <>
            {" / "}
            <Link href={`/categoria/${product.category_slug}`} className="hover:text-foreground">{product.category_name}</Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="space-y-3">
          <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted">
            <ProductImage src={product.images[0]} alt={product.name} priority sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((src, i) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                  <ProductImage src={src} alt={`${product.name} - foto ${i + 2}`} sizes="12vw" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="md:sticky md:top-32 md:self-start">
          {product.brand && <p className="text-xs uppercase tracking-wider text-soft">{product.brand}</p>}
          <h1 className="mt-1 font-display text-3xl leading-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold">{formatPrice(product.price_cents)}</span>
            {off > 0 && (
              <>
                <span className="text-soft line-through">{formatPrice(product.compare_at_price_cents!)}</span>
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">-{off}%</span>
              </>
            )}
          </div>

          <div className="mt-8">
            <WhatsappButton slug={product.slug} disabled={!product.in_stock} />
            <p className="mt-3 text-center text-xs text-soft">
              Abre o WhatsApp com este produto já na mensagem.
            </p>
          </div>

          {product.description && (
            <div className="mt-10 border-t border-line pt-6">
              <h2 className="mb-2 text-sm font-medium">Sobre o produto</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-soft">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 font-display text-2xl">Você também pode gostar</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
