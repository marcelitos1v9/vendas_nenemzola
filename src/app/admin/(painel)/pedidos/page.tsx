import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { updateOrderStatus } from "@/app/admin/actions";
import { formatPrice } from "@/lib/format";
import { channelLabels, statusLabels } from "@/lib/admin-labels";

export default async function OrdersAdmin() {
  const { supabase } = await requireAdmin();
  const { data: orders } = await supabase
    .from("orders")
    .select("id, number, customer_name, channel, status, total_cents, created_at, order_items(product_name, quantity)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Vendas</h1>
        <Link href="/admin/pedidos/novo" className="rounded-full bg-accent px-5 py-2.5 text-sm text-white transition hover:bg-accent-strong">Registrar venda</Link>
      </div>
      <p className="text-sm text-soft">Fechou uma venda pelo WhatsApp? Registre aqui para ela entrar no relatório e baixar o estoque.</p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="text-left text-soft">
            <tr><th className="p-4 font-normal">#</th><th className="font-normal">Data</th><th className="font-normal">Cliente</th><th className="font-normal">Itens</th><th className="font-normal">Canal</th><th className="font-normal">Total</th><th className="font-normal">Status</th></tr>
          </thead>
          <tbody>
            {(orders ?? []).map((o) => (
              <tr key={o.id} className="border-t border-line align-top">
                <td className="p-4">{o.number}</td>
                <td className="py-4">{new Date(o.created_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</td>
                <td className="py-4">{o.customer_name ?? "-"}</td>
                <td className="py-4">{o.order_items.map((i) => `${i.quantity}x ${i.product_name}`).join(", ")}</td>
                <td className="py-4">{channelLabels[o.channel as keyof typeof channelLabels]}</td>
                <td className="py-4">{formatPrice(o.total_cents)}</td>
                <td className="py-3 pr-4">
                  <form action={updateOrderStatus.bind(null, o.id)} className="flex gap-1">
                    <select name="status" aria-label={`Status da venda ${o.number}`} defaultValue={o.status} className="rounded-lg border border-line bg-surface px-2 py-1">
                      {Object.entries(statusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    <button className="rounded-lg border border-line px-2.5 text-xs transition hover:border-accent hover:text-accent">Salvar</button>
                  </form>
                </td>
              </tr>
            ))}
            {!orders?.length && <tr><td colSpan={7} className="p-8 text-center text-soft">Nenhuma venda registrada ainda. Fechou uma no WhatsApp? Toque em Registrar venda.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
