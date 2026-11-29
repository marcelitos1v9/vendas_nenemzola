import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-card";

export async function generateStaticParams() {
  const categories = await getCategories();
  const params = categories.map((c) => ({ slug: c.slug }));
  // Cache Components exige pelo menos um parâmetro no build (banco vazio)
  return params.length ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  return { title: category?.name ?? "Categoria" };
}

export default async function CategoryPage({ params }: PageProps<"/categoria/[slug]">) {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) notFound();
  const products = await getProducts({ category: slug });

  return (
    <section className="py-10">
      <h1 className="mb-8 font-display text-4xl">{category.name}</h1>
      <ProductGrid products={products} />
    </section>
  );
}
