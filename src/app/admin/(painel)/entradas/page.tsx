import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { purchaseStatusLabels } from "@/lib/purchase-labels";

export default async function PurchasesAdmin() {
  const { supabase } = await requireAdmin();
  const { data: purchases } = await supabase
    .from("purchases")
    .select("id, number, supplier_order_ref, ordered_at, status, items_cents, shipping_cents, discount_cents, other_cents, suppliers(name), purchase_items(quantity, units_per_pack)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Entradas de mercadoria</h1>
        <Link href="/admin/entradas/nova" className="rounded-full bg-accent px-5 py-2.5 text-sm text-white transition hover:bg-accent-strong">Nova entrada</Link>
      </div>
      <p className="text-sm text-soft">Cada compra feita num fornecedor vira uma entrada. Quando a mercadoria chega, a entrada soma o estoque e guarda o custo de cada produto com o frete dividido.</p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="text-left text-soft">
            <tr><th className="p-4 font-normal">#</th><th className="font-normal">Data</th><th className="font-normal">Fornecedor</th><th className="font-normal">Pedido</th><th className="font-normal">Unidades</th><th className="font-normal">Total pago</th><th className="pr-4 font-normal">Situação</th></tr>
          </thead>
          <tbody>
            {(purchases ?? []).map((p) => {
              const units = p.purchase_items.reduce((n, i) => n + i.quantity * i.units_per_pack, 0);
              const total = Math.max(p.items_cents + p.shipping_cents + p.other_cents - p.discount_cents, 0);
              return (
                <tr key={p.id} className="border-t border-line">
                  <td className="p-4"><Link href={`/admin/entradas/${p.id}`} className="hover:underline">{p.number}</Link></td>
                  <td>{new Date(`${p.ordered_at}T12:00:00`).toLocaleDateString("pt-BR")}</td>
                  <td><Link href={`/admin/entradas/${p.id}`} className="hover:underline">{(p.suppliers as unknown as { name: string } | null)?.name ?? "-"}</Link></td>
                  <td>{p.supplier_order_ref ?? "-"}</td>
                  <td>{units}</td>
                  <td>{formatPrice(total)}</td>
                  <td className="pr-4">{p.status === "ordered" ? <span className="text-accent">{purchaseStatusLabels.ordered}</span> : purchaseStatusLabels[p.status as keyof typeof purchaseStatusLabels]}</td>
                </tr>
              );
            })}
            {!purchases?.length && <tr><td colSpan={7} className="p-8 text-center text-soft">Nenhuma entrada ainda. Fez um pedido num fornecedor? Toque em Nova entrada.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
