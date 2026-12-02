import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { applySuggestedPrices, cancelPurchase, receivePurchase } from "@/app/admin/purchase-actions";
import { formatPrice } from "@/lib/format";
import { suggestedPriceCents } from "@/lib/pricing";
import { purchaseStatusLabels } from "@/lib/purchase-labels";

type Item = {
  id: string; description: string | null; quantity: number; unit_price_cents: number; units_per_pack: number;
  landed_unit_cost_cents: number | null;
  products: { id: string; name: string; brand: string | null; price_cents: number; cost_cents: number | null; active: boolean; images: string[] } | null;
};

export default async function PurchaseDetail({ params, searchParams }: PageProps<"/admin/entradas/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase
    .from("purchases")
    .select("*, suppliers(name, website), purchase_items(id, description, quantity, unit_price_cents, units_per_pack, landed_unit_cost_cents, position, products(id, name, brand, price_cents, cost_cents, active, images))")
    .eq("id", id)
    .order("position", { referencedTable: "purchase_items" })
    .maybeSingle();
  if (!p) notFound();

  const supplier = p.suppliers as unknown as { name: string; website: string | null } | null;
  const items = p.purchase_items as unknown as Item[];
  const total = Math.max(p.items_cents + p.shipping_cents + p.other_cents - p.discount_cents, 0);
  const factor = p.items_cents > 0 ? total / p.items_cents : 1;
  const landed = (it: Item) => it.landed_unit_cost_cents ?? Math.round((it.quantity * it.unit_price_cents * factor) / (it.quantity * it.units_per_pack));
  const withoutPrice = items.filter((it) => it.products && it.products.price_cents === 0).length;
  const incomplete = items.filter((it) => it.products && (!it.products.active || it.products.images.length === 0));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-soft"><Link href="/admin/entradas" className="hover:underline">Entradas</Link> · #{p.number}</p>
          <h1 className="font-display text-3xl">{supplier?.name ?? "Fornecedor"}</h1>
          <p className="text-sm text-soft">
            {supplier?.website && <>{supplier.website} · </>}
            {p.supplier_order_ref && <>pedido {p.supplier_order_ref} · </>}
            {new Date(`${p.ordered_at}T12:00:00`).toLocaleDateString("pt-BR")} · <strong className={p.status === "ordered" ? "text-accent" : "text-foreground"}>{purchaseStatusLabels[p.status as keyof typeof purchaseStatusLabels]}</strong>
            {p.received_at && <> em {new Date(p.received_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</>}
          </p>
        </div>
        {p.status === "ordered" && (
          <div className="flex items-center gap-4">
            <form action={cancelPurchase.bind(null, p.id)}><button className="text-sm text-soft hover:text-accent hover:underline">Cancelar compra</button></form>
            <form action={receivePurchase.bind(null, p.id)}><button className="rounded-full bg-accent px-6 py-2.5 text-sm text-white transition hover:bg-accent-strong">Chegou: dar entrada no estoque</button></form>
          </div>
        )}
      </div>

      {sp.erro === "receber" && <p role="alert" className="text-sm text-accent">Não foi possível dar entrada. Tente de novo.</p>}
      {typeof sp.precos === "string" && <p role="status" className="text-sm">Preço sugerido aplicado em {sp.precos} produto(s).</p>}

      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="text-left text-soft">
            <tr><th className="p-4 font-normal">Produto</th><th className="font-normal">Qtd</th><th className="font-normal">Pago</th><th className="font-normal">Unidades</th><th className="font-normal">Custo c/ frete (un.)</th><th className="font-normal">Preço sugerido</th><th className="pr-4 font-normal">Preço na loja</th></tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-t border-line align-top">
                <td className="p-4">
                  {it.products ? <Link href={`/admin/produtos/${it.products.id}`} className="hover:underline">{it.products.name}</Link> : "-"}
                  {it.description && <span className="block text-xs text-soft">Na nota: {it.description}</span>}
                </td>
                <td className="py-4">{it.quantity}{it.units_per_pack > 1 && <span className="text-soft"> kit c/ {it.units_per_pack}</span>}</td>
                <td className="py-4">{formatPrice(it.quantity * it.unit_price_cents)}</td>
                <td className="py-4">{it.quantity * it.units_per_pack}</td>
                <td className="py-4">{formatPrice(landed(it))}</td>
                <td className="py-4">{formatPrice(suggestedPriceCents(it.products?.cost_cents ?? landed(it)))}</td>
                <td className="py-4 pr-4">{it.products && it.products.price_cents > 0 ? formatPrice(it.products.price_cents) : <span className="text-soft">sem preço</span>}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-line text-soft">
            <tr><td colSpan={7} className="p-4">
              Itens {formatPrice(p.items_cents)} + frete {formatPrice(p.shipping_cents)}
              {p.other_cents > 0 && <> + taxas {formatPrice(p.other_cents)}</>}
              {p.discount_cents > 0 && <> − desconto {formatPrice(p.discount_cents)}</>} = <strong className="text-foreground">{formatPrice(total)}</strong>
            </td></tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-soft">Preço sugerido = (custo com frete + 3% de perdas + R$ 1,40 de embalagem) × 2,2, arredondado para ,90. É a mesma regra da planilha de precificação.</p>

      {p.status === "received" && withoutPrice > 0 && (
        <form action={applySuggestedPrices.bind(null, p.id)} className="flex flex-wrap items-center gap-4 rounded-2xl bg-muted p-4 text-sm">
          <span>{withoutPrice} produto(s) desta entrada estão sem preço na loja.</span>
          <button className="rounded-full border border-accent px-5 py-2 text-accent transition hover:bg-accent hover:text-white">Usar o preço sugerido neles</button>
        </form>
      )}

      {incomplete.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface p-5 text-sm">
          <h2 className="mb-2 font-medium">Falta completar no site</h2>
          <p className="mb-3 text-soft">Estes produtos ainda estão ocultos ou sem foto. Abra cada um, coloque foto e descrição e marque como visível.</p>
          <ul className="grid gap-1">
            {incomplete.map((it) => (
              <li key={it.id}><Link href={`/admin/produtos/${it.products!.id}`} className="text-accent hover:underline">{it.products!.name}</Link>
                <span className="text-soft"> · {[!it.products!.images.length && "sem foto", !it.products!.active && "oculto"].filter(Boolean).join(", ")}</span></li>
            ))}
          </ul>
        </section>
      )}
      {p.notes && <p className="text-sm text-soft">Obs.: {p.notes}</p>}
    </div>
  );
}
