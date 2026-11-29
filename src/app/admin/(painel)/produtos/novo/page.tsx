import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "../product-form";

export default async function NewProduct() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase.from("categories").select("id, name").order("position");
  return (
    <div>
      <h1 className="mb-8 font-display text-3xl">Novo produto</h1>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
