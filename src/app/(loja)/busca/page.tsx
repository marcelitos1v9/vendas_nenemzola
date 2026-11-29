import type { Metadata } from "next";
import { Suspense } from "react";
import { searchProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-card";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };

async function Results({ searchParams }: { searchParams: PageProps<"/busca">["searchParams"] }) {
  const { q } = await searchParams;
  const term = typeof q === "string" ? q : "";
  if (!term) return null;
  const results = await searchProducts(term);
  return (
    <>
      <p className="mb-6 text-sm text-soft">{results.length} resultado(s) para “{term.slice(0, 60)}”</p>
      <ProductGrid products={results} />
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/busca">) {
  return (
    <section className="py-10">
      <h1 className="mb-6 font-display text-4xl">Buscar</h1>
      <form action="/busca" className="mb-10">
        <input
          type="search"
          name="q"
          maxLength={60}
          placeholder="Perfume, batom, hidratante..."
          autoFocus
          className="w-full rounded-full border border-line bg-surface px-6 py-4 outline-none focus:border-foreground"
        />
      </form>
      <Suspense fallback={<p className="text-soft">Buscando...</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
