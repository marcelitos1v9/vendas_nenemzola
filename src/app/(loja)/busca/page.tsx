import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCategories, searchProducts } from "@/lib/catalog";
import { EmptyState, ProductGrid } from "@/components/product-card";
import { SearchForm } from "@/components/search-form";
import { GridSkeleton } from "@/components/skeletons";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };

async function Results({ searchParams }: { searchParams: PageProps<"/busca">["searchParams"] }) {
  const { q } = await searchParams;
  const term = (typeof q === "string" ? q : "").trim().slice(0, 60);
  if (!term) return <Suggestions title="Que tal começar por uma categoria?" />;
  if (term.length < 2) {
    return <p className="text-sm text-soft">Digite pelo menos 2 letras para buscar.</p>;
  }
  const results = await searchProducts(term);
  if (results.length === 0) {
    return (
      <>
        <EmptyState
          title={`Não achamos “${term}”`}
          text="Tente outra palavra, como a marca ou o tipo de produto. Se preferir, pergunte pra gente no WhatsApp: às vezes temos o que você procura."
        >
          <Link href="/" className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-strong">
            Ver todos os produtos
          </Link>
          <a href="/api/whatsapp" target="_blank" rel="nofollow noopener noreferrer" className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium transition hover:border-whatsapp hover:text-whatsapp-strong">
            Perguntar no WhatsApp
          </a>
        </EmptyState>
        <Suggestions title="Ou veja por categoria" />
      </>
    );
  }
  return (
    <>
      <p className="mb-6 text-sm text-soft" role="status">
        {results.length === 1 ? "1 produto encontrado" : `${results.length} produtos encontrados`} para “{term}”
      </p>
      <ProductGrid products={results} />
    </>
  );
}

async function Suggestions({ title }: { title: string }) {
  const categories = await getCategories();
  if (!categories.length) return null;
  return (
    <div className="mt-10">
      <p className="mb-3 text-sm text-soft">{title}</p>
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <Link key={c.id} href={`/categoria/${c.slug}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm transition hover:border-accent/40 hover:bg-accent-soft hover:text-accent">
            {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/busca">) {
  return (
    <section className="py-10">
      <h1 className="mb-6 font-display text-4xl">Buscar</h1>
      <div className="mb-10">
        <Suspense fallback={<div className="h-[58px] rounded-full border border-line bg-surface" />}>
          <SearchForm />
        </Suspense>
      </div>
      <Suspense fallback={<GridSkeleton count={4} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
