import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getCategories, getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-card";

export default async function Home() {
  const [featured, products, categories] = await Promise.all([
    getProducts({ featured: true }),
    getProducts(),
    getCategories(),
  ]);

  return (
    <>
      <section className="my-6 overflow-hidden rounded-3xl bg-gradient-to-br from-accent-soft via-muted to-background px-6 py-14 sm:px-12 sm:py-20">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Novidades da estação</p>
        <h1 className="mt-3 max-w-xl font-display text-4xl leading-tight sm:text-6xl">{siteConfig.tagline}</h1>
        <p className="mt-4 max-w-md text-soft">
          Escolha seu produto e finalize direto com a gente pelo WhatsApp, com atendimento pessoal.
        </p>
        <Link href="#produtos" className="mt-8 inline-flex rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">
          Ver produtos
        </Link>
      </section>

      {categories.length > 0 && (
        <section aria-label="Categorias" className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 py-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/categoria/${c.slug}`} className="shrink-0 rounded-full border border-line bg-surface px-5 py-2.5 text-sm transition hover:border-foreground">
              {c.name}
            </Link>
          ))}
        </section>
      )}

      {featured.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-6 font-display text-2xl">Destaques</h2>
          <ProductGrid products={featured.slice(0, 4)} />
        </section>
      )}

      <section id="produtos" className="mt-16 scroll-mt-28">
        <h2 className="mb-6 font-display text-2xl">Todos os produtos</h2>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
