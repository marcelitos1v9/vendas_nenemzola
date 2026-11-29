import { requireAdmin } from "@/lib/auth";
import { OrderForm } from "./order-form";

export default async function NewOrder() {
  const { supabase } = await requireAdmin();
  const { data: products } = await supabase
    .from("products")
    .select("id, name, price_cents, stock")
    .eq("active", true)
    .order("name");
  return (
    <div>
      <h1 className="mb-8 font-display text-3xl">Registrar venda</h1>
      <OrderForm products={products ?? []} />
    </div>
  );
}
