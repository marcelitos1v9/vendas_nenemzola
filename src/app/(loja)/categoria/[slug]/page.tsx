import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategorySkeleton } from "@/components/skeletons";
import { getCategories, getProducts } from "@/lib/catalog";
import { EmptyState, ProductGrid } from "@/components/product-card";

export async function generateStaticParams() {
  const categories = await getCategories();
  const params = categories.map((c) => ({ slug: c.slug }));
  // Cache Components exige pelo menos um parâmetro no build (banco vazio)
  return params.length ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return { title: "Categoria", robots: { index: false } };
  return {
    title: category.name,
    description: `${category.name} escolhidos a dedo pela Zola. Veja preços e peça pelo WhatsApp.`,
    alternates: { canonical: `/categoria/${category.slug}` },
  };
}

/** `params` lido dentro do Suspense para a navegação ser instantânea. */
export default function CategoryPage({ params }: PageProps<"/categoria/[slug]">) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: PageProps<"/categoria/[slug]">["params"] }) {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) notFound();
  const products = await getProducts({ category: slug });

  return (
    <section className="py-10">
      <div className="mb-8">
        <h1 className="font-display text-4xl">{category.name}</h1>
        <p className="mt-2 text-sm text-soft">
          {products.length === 0 ? "Em breve" : products.length === 1 ? "1 produto" : `${products.length} produtos`}
        </p>
      </div>
      <ProductGrid
        products={products}
        empty={
          <EmptyState
            title="Ainda não chegou nada aqui"
            text="Estamos separando produtos para esta categoria. Quer uma indicação? Chame a gente no WhatsApp."
          />
        }
      />
    </section>
  );
}
