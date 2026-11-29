import type { CatalogProduct, Category } from "./types";

/** Usado só quando o Supabase ainda não foi configurado. */
export const demoCategories: Category[] = [
  { id: "c1", name: "Perfumes", slug: "perfumes", position: 1 },
  { id: "c2", name: "Skincare", slug: "skincare", position: 2 },
  { id: "c3", name: "Maquiagem", slug: "maquiagem", position: 3 },
  { id: "c4", name: "Corpo e banho", slug: "corpo-e-banho", position: 4 },
];

const base = {
  images: [] as string[],
  in_stock: true,
  created_at: "2026-11-29T00:00:00Z",
  brand: null,
};

export const demoProducts: CatalogProduct[] = [
  { ...base, id: "p1", slug: "perfume-floral-100ml", name: "Perfume Floral 100ml", description: "Fragrância floral delicada, com notas de flor de laranjeira e baunilha.", price_cents: 18990, compare_at_price_cents: 22990, featured: true, category_slug: "perfumes", category_name: "Perfumes" },
  { ...base, id: "p2", slug: "serum-vitamina-c", name: "Sérum Vitamina C", description: "Uniformiza o tom e ilumina a pele. Uso diário.", price_cents: 8990, compare_at_price_cents: null, featured: true, category_slug: "skincare", category_name: "Skincare" },
  { ...base, id: "p3", slug: "batom-matte-rose", name: "Batom Matte Rosé", description: "Alta pigmentação e longa duração, acabamento aveludado.", price_cents: 3990, compare_at_price_cents: null, featured: true, category_slug: "maquiagem", category_name: "Maquiagem" },
  { ...base, id: "p4", slug: "hidratante-corporal-amendoas", name: "Hidratante Corporal Amêndoas", description: "Hidratação por 24h com óleo de amêndoas.", price_cents: 4990, compare_at_price_cents: 5990, featured: false, category_slug: "corpo-e-banho", category_name: "Corpo e banho" },
  { ...base, id: "p5", slug: "base-liquida-natural", name: "Base Líquida Natural", description: "Cobertura média, acabamento natural e FPS 20.", price_cents: 6990, compare_at_price_cents: null, featured: false, category_slug: "maquiagem", category_name: "Maquiagem" },
  { ...base, id: "p6", slug: "body-splash-frutas", name: "Body Splash Frutas Vermelhas", description: "Refrescante e leve para o dia a dia.", price_cents: 5490, compare_at_price_cents: null, featured: false, category_slug: "perfumes", category_name: "Perfumes", in_stock: false },
];
