import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { demoCategories, demoProducts } from "@/lib/demo-data";
import type { CatalogProduct, Category } from "@/lib/types";

export const CATALOG_TAG = "catalog";

const PRODUCT_COLUMNS =
  "id, slug, name, description, brand, price_cents, compare_at_price_cents, images, featured, in_stock, category_slug, category_name, created_at";

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured) return demoCategories;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, name, slug, position")
    .eq("active", true)
    .order("position");
  if (error) throw new Error("Falha ao carregar categorias");
  return data;
}

export async function getProducts(opts: {
  category?: string;
  featured?: boolean;
} = {}): Promise<CatalogProduct[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    return demoProducts.filter(
      (p) =>
        (!opts.category || p.category_slug === opts.category) &&
        (!opts.featured || p.featured),
    );
  }

  let query = createPublicClient()
    .from("catalog_products")
    .select(PRODUCT_COLUMNS)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200);
  if (opts.category) query = query.eq("category_slug", opts.category);
  if (opts.featured) query = query.eq("featured", true);

  const { data, error } = await query;
  if (error) throw new Error("Falha ao carregar produtos");
  return data as CatalogProduct[];
}

export async function getProductBySlug(
  slug: string,
): Promise<CatalogProduct | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  if (!isSupabaseConfigured) {
    return demoProducts.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await createPublicClient()
    .from("catalog_products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Falha ao carregar produto");
  return data as CatalogProduct | null;
}

/** Busca simples por nome/marca. O termo é limpo antes de ir ao banco. */
export async function searchProducts(term: string): Promise<CatalogProduct[]> {
  const clean = term
    .normalize("NFC")
    .replace(/[%_,()*\\]/g, " ")
    .trim()
    .slice(0, 60);
  if (clean.length < 2) return [];
  const all = await getProducts();
  const needle = clean
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return all.filter((p) =>
    [p.name, p.brand ?? "", p.category_name ?? ""]
      .join(" ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .includes(needle),
  );
}
