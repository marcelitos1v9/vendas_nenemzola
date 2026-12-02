"use client";

import { useActionState, useState } from "react";
import { createOrder, type FormState } from "@/app/admin/actions";
import { channelLabels, inputClass, statusLabels } from "@/lib/admin-labels";
import { formatPrice } from "@/lib/format";

type P = { id: string; name: string; price_cents: number; stock: number };

export function OrderForm({ products }: { products: P[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createOrder, {});
  const [rows, setRows] = useState([{ key: 0, id: "", qty: 1 }]);
  const subtotal = rows.reduce((sum, r) => sum + (products.find((p) => p.id === r.id)?.price_cents ?? 0) * r.qty, 0);

  return (
    <form action={action} className="grid max-w-3xl gap-5">
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm">Produtos</legend>
        {rows.map((r, i) => (
          <div key={r.key} className="flex gap-2">
            <select name="product_id" required value={r.id} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, id: e.target.value } : x)))} className={inputClass}>
              <option value="">Escolha o produto</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({formatPrice(p.price_cents)}, estoque {p.stock})</option>)}
            </select>
            <input name="quantity" type="number" min={1} max={999} value={r.qty} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, qty: Math.min(999, Math.max(1, Number(e.target.value) || 1)) } : x)))} className={`${inputClass} w-24`} />
            {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="rounded-lg px-2 text-soft transition hover:bg-muted hover:text-accent" aria-label={`Remover produto ${i + 1}`}>✕</button>}
          </div>
        ))}
        <button type="button" onClick={() => setRows([...rows, { key: Date.now(), id: "", qty: 1 }])} className="w-fit text-sm text-accent">+ adicionar produto</button>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">Cliente
          <input name="customer_name" maxLength={120} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Telefone
          <input name="customer_phone" maxLength={20} inputMode="tel" className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Canal
          <select name="channel" defaultValue="whatsapp" className={inputClass}>
            {Object.entries(channelLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">Status
          <select name="status" defaultValue="paid" className={inputClass}>
            {Object.entries(statusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">Pagamento
          <select name="payment_method" defaultValue="pix" className={inputClass}>
            <option value="pix">Pix</option>
            <option value="cartao">Cartão</option>
            <option value="dinheiro">Dinheiro</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">Desconto (R$)
          <input name="discount" inputMode="decimal" placeholder="0,00" className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Frete (R$)
          <input name="shipping" inputMode="decimal" placeholder="0,00" className={inputClass} />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm">Observações
        <textarea name="notes" rows={3} maxLength={2000} className={inputClass} />
      </label>

      <p className="text-sm text-soft">Subtotal: <strong className="text-foreground">{formatPrice(subtotal)}</strong> (o valor final é calculado no servidor com os preços cadastrados)</p>
      {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      <button disabled={pending} className="w-fit rounded-full bg-accent px-8 py-3 text-sm font-medium text-white transition hover:bg-accent-strong disabled:opacity-60">
        {pending ? "Salvando..." : "Registrar venda"}
      </button>
    </form>
  );
}
