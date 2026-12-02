import { requireAdmin } from "@/lib/auth";
import { PurchaseForm } from "./purchase-form";

export default async function NewPurchase() {
  const { supabase } = await requireAdmin();
  const [{ data: products }, { data: suppliers }] = await Promise.all([
    supabase.from("products").select("id, name, brand, stock").order("name"),
    supabase.from("suppliers").select("name, website").order("name"),
  ]);
  return (
    <div>
      <h1 className="mb-2 font-display text-3xl">Nova entrada</h1>
      <p className="mb-8 text-sm text-soft">Registre a compra assim que fizer o pedido no fornecedor. Quando chegar, é só abrir a entrada e tocar em &quot;Chegou&quot;.</p>
      <PurchaseForm products={products ?? []} suppliers={suppliers ?? []} />
    </div>
  );
}
