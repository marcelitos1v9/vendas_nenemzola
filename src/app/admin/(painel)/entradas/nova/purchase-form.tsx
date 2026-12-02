"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/admin/actions";
import { createPurchase } from "@/app/admin/purchase-actions";
import { inputClass } from "@/lib/admin-labels";
import { formatPrice, parsePriceToCents } from "@/lib/format";

type Product = { id: string; name: string; brand: string | null; stock: number };
type Supplier = { name: string; website: string | null };
type Row = { key: number; product: string; qty: string; price: string; pack: string };

const cents = (v: string) => parsePriceToCents(v) ?? 0;
const small = "grid gap-1 text-xs text-soft";

export function PurchaseForm({ products, suppliers }: { products: Product[]; suppliers: Supplier[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createPurchase, {});
  const [rows, setRows] = useState<Row[]>([{ key: 1, product: "", qty: "1", price: "", pack: "1" }]);
  const [shipping, setShipping] = useState("");
  const [discount, setDiscount] = useState("");
  const [other, setOther] = useState("");
  const [website, setWebsite] = useState("");

  const set = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const items = rows.reduce((s, r) => s + cents(r.price) * (Number(r.qty) || 0), 0);
  const total = Math.max(items + cents(shipping) + cents(other) - cents(discount), 0);
  const factor = items > 0 ? total / items : 1;

  return (
    <form action={action} className="grid max-w-4xl gap-8">
      <section className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">Fornecedor
          <input name="supplier_name" required maxLength={120} list="fornecedores" className={inputClass}
            onChange={(e) => { const s = suppliers.find((x) => x.name.toLowerCase() === e.target.value.trim().toLowerCase()); if (s?.website) setWebsite(s.website); }} />
          <datalist id="fornecedores">{suppliers.map((s) => <option key={s.name} value={s.name} />)}</datalist>
        </label>
        <label className="grid gap-1.5 text-sm">Site do fornecedor
          <input name="supplier_website" maxLength={200} placeholder="ex.: distribuidorajcf.com.br" value={website} onChange={(e) => setWebsite(e.target.value)} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Nº do pedido no fornecedor
          <input name="supplier_order_ref" maxLength={60} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Data da compra
          <input name="ordered_at" type="date" className={inputClass} />
        </label>
      </section>

      <fieldset className="grid gap-4">
        <legend className="mb-1 text-sm">Itens (como estão na nota)</legend>
        <p className="text-xs text-soft">Kit com várias unidades do mesmo produto: preencha &quot;Unidades por item&quot; (ex.: kit com 6 = 6). Caixa com cores diferentes: uma linha por cor, dividindo o valor da caixa.</p>
        {rows.map((r, i) => {
          const units = (Number(r.qty) || 0) * (Number(r.pack) || 1);
          const landed = units > 0 ? Math.round((cents(r.price) * (Number(r.qty) || 0) * factor) / units) : 0;
          return (
            <div key={r.key} className="grid gap-3 rounded-2xl border border-line bg-surface p-4">
              <input type="hidden" name="row" value={r.key} />
              <div className="flex gap-2">
                <label className="grid flex-1 gap-1.5 text-sm">Produto
                  <select name={`it_${r.key}_product`} required value={r.product} onChange={(e) => set(i, { product: e.target.value })} className={inputClass}>
                    <option value="">Escolha o produto</option>
                    <option value="new">+ Produto novo (cadastrar agora)</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.brand ? ` · ${p.brand}` : ""} (estoque {p.stock})</option>)}
                  </select>
                </label>
                {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="self-end rounded-lg px-2 py-2.5 text-soft transition hover:bg-muted hover:text-accent" aria-label={`Remover item ${i + 1}`}>✕</button>}
              </div>
              {r.product === "new" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm">Nome do produto novo
                    <input name={`it_${r.key}_new_name`} required maxLength={120} className={inputClass} />
                  </label>
                  <label className="grid gap-1.5 text-sm">Marca
                    <input name={`it_${r.key}_new_brand`} maxLength={80} className={inputClass} />
                  </label>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className={`${small} col-span-2`}>Nome na nota (opcional)
                  <input name={`it_${r.key}_description`} maxLength={200} className={inputClass} />
                </label>
                <label className={small}>Quantidade
                  <input name={`it_${r.key}_qty`} type="number" min={1} max={999} required value={r.qty} onChange={(e) => set(i, { qty: e.target.value })} className={inputClass} />
                </label>
                <label className={small}>Preço pago (R$)
                  <input name={`it_${r.key}_price`} inputMode="decimal" required placeholder="0,00" value={r.price} onChange={(e) => set(i, { price: e.target.value })} className={inputClass} />
                </label>
                <label className={small}>Unidades por item
                  <input name={`it_${r.key}_pack`} type="number" min={1} max={100} value={r.pack} onChange={(e) => set(i, { pack: e.target.value })} className={inputClass} />
                </label>
                <p className="col-span-2 self-end pb-2.5 text-xs text-soft sm:col-span-3">
                  Entram <strong className="text-foreground">{units} un.</strong> no estoque · custo com frete <strong className="text-foreground">{formatPrice(landed)}</strong> por unidade
                </p>
              </div>
            </div>
          );
        })}
        <button type="button" onClick={() => setRows([...rows, { key: Date.now(), product: "", qty: "1", price: "", pack: "1" }])} className="w-fit text-sm text-accent">+ adicionar item</button>
      </fieldset>

      <section className="grid gap-5 sm:grid-cols-3">
        <label className="grid gap-1.5 text-sm">Frete (R$)
          <input name="shipping" inputMode="decimal" placeholder="0,00" value={shipping} onChange={(e) => setShipping(e.target.value)} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Desconto (R$)
          <input name="discount" inputMode="decimal" placeholder="0,00" value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Outras taxas (R$)
          <input name="other" inputMode="decimal" placeholder="0,00" value={other} onChange={(e) => setOther(e.target.value)} className={inputClass} />
        </label>
      </section>
      <label className="grid gap-1.5 text-sm">Observações
        <textarea name="notes" rows={2} maxLength={2000} className={inputClass} />
      </label>

      <div className="rounded-2xl bg-muted p-4 text-sm">
        Itens {formatPrice(items)} + frete {formatPrice(cents(shipping))}{cents(other) > 0 && ` + taxas ${formatPrice(cents(other))}`}{cents(discount) > 0 && ` − desconto ${formatPrice(cents(discount))}`} = <strong>{formatPrice(total)}</strong>
        <span className="block text-xs text-soft">O frete e o desconto são divididos entre os itens na proporção do valor de cada um.</span>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="receive_now" className="size-4 accent-[var(--color-accent)]" />
        A mercadoria já chegou: dar entrada no estoque agora
      </label>

      {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      <button disabled={pending} className="w-fit rounded-full bg-accent px-8 py-3 text-sm font-medium text-white transition hover:bg-accent-strong disabled:opacity-60">
        {pending ? "Salvando..." : "Salvar entrada"}
      </button>
    </form>
  );
}
