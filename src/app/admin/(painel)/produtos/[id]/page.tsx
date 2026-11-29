import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { deleteProduct } from "@/app/admin/actions";
import { ProductForm } from "../product-form";

export default async function EditProduct({ params }: PageProps<"/admin/produtos/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id, name").order("position"),
  ]);
  if (!product) notFound();

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-3xl">Editar produto</h1>
        <form action={deleteProduct.bind(null, product.id)}>
          <button className="text-sm text-accent hover:underline">Ocultar da loja</button>
        </form>
      </div>
      <ProductForm product={product} categories={categories ?? []} />
    </div>
  );
}
