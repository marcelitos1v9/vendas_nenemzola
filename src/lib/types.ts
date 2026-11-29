export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  brand: string | null;
  price_cents: number;
  compare_at_price_cents: number | null;
  images: string[];
  featured: boolean;
  in_stock: boolean;
  category_slug: string | null;
  category_name: string | null;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  position: number;
};
