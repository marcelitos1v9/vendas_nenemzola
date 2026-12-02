import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-card";
import { HowItWorks } from "@/components/how-it-works";
import { ArrowRightIcon } from "@/components/icons";

export default async function Home() {
  const [featured, products] = await Promise.all([getProducts({ featured: true }), getProducts()]);

  return (
    <>
      <section className="relative my-6 overflow-hidden rounded-3xl bg-gradient-to-br from-accent-soft via-muted to-background px-6 py-14 sm:px-12 sm:py-20">
        {/* Arco da marca como moldura decorativa */}
        <div aria-hidden className="pointer-events-none absolute -bottom-24 right-[-3rem] hidden h-[26rem] w-72 rounded-t-full border-2 border-rose/50 sm:block lg:right-16" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 right-4 hidden h-80 w-56 rounded-t-full bg-accent-soft/80 sm:block lg:right-24" />
        <div className="relative">
          <p className="font-display text-lg italic text-accent">{siteConfig.signature}</p>
          <h1 className="mt-3 max-w-xl font-display text-4xl leading-[1.1] sm:text-6xl">{siteConfig.tagline}</h1>
          <p className="mt-5 max-w-md leading-relaxed text-soft">
            Produtos escolhidos a dedo, preço justo e alguém de verdade do outro lado. Viu algo que gostou? É só chamar no WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#produtos"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white shadow-sm shadow-accent/30 transition hover:bg-accent-strong active:scale-[0.98]"
            >
              Ver produtos
              <ArrowRightIcon />
            </Link>
            <Link
              href="/ajuda"
              className="inline-flex items-center rounded-full px-4 py-3 text-sm font-medium text-accent underline-offset-4 transition hover:underline"
            >
              Como comprar
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="como-comprar" className="mt-10">
        <h2 id="como-comprar" className="sr-only">Como comprar</h2>
        <HowItWorks heading="h3" />
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="destaques" className="mt-16">
          <h2 id="destaques" className="mb-6 font-display text-2xl sm:text-3xl">Queridinhos da Zola</h2>
          <ProductGrid products={featured.slice(0, 4)} tourFirst />
        </section>
      )}

      <section id="produtos" aria-labelledby="todos" className="mt-16 scroll-mt-32">
        <h2 id="todos" className="mb-6 font-display text-2xl sm:text-3xl">Todos os produtos</h2>
        <ProductGrid products={products} tourFirst={featured.length === 0} />
      </section>
    </>
  );
}
