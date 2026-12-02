"use client";

import Image from "next/image";
import { useActionState } from "react";
import { saveProduct, type FormState } from "@/app/admin/actions";
import { inputClass } from "@/lib/admin-labels";

type Product = {
  id: string; name: string; slug: string; description: string; brand: string | null;
  category_id: string | null; price_cents: number; compare_at_price_cents: number | null;
  cost_cents: number | null; stock: number; featured: boolean; active: boolean; images: string[];
};

const money = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));

export function ProductForm({ product, categories }: { product?: Product; categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveProduct.bind(null, product?.id ?? null),
    {},
  );

  return (
    <form action={action} className="grid max-w-3xl gap-5">
      <label className="grid gap-1.5 text-sm">Nome
        <input name="name" required maxLength={120} defaultValue={product?.name} className={inputClass} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">Marca
          <input name="brand" maxLength={80} defaultValue={product?.brand ?? ""} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Categoria
          <select name="category_id" defaultValue={product?.category_id ?? ""} className={inputClass}>
            <option value="">Sem categoria</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <label className="grid gap-1.5 text-sm">Descrição
        <textarea name="description" rows={5} maxLength={4000} defaultValue={product?.description} className={inputClass} />
      </label>
      <div className="grid gap-5 sm:grid-cols-4">
        <label className="grid gap-1.5 text-sm">Preço (R$)
          <input name="price" required inputMode="decimal" placeholder="49,90" defaultValue={money(product?.price_cents)} aria-describedby="price-hint" className={inputClass} />
          <span id="price-hint" className="text-xs text-soft">0 = “Consulte no WhatsApp”</span>
        </label>
        <label className="grid gap-1.5 text-sm">Preço antigo
          <input name="compare_at_price" inputMode="decimal" placeholder="opcional" defaultValue={money(product?.compare_at_price_cents)} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Custo (só você vê)
          <input name="cost" inputMode="decimal" placeholder="opcional" defaultValue={money(product?.cost_cents)} className={inputClass} />
        </label>
        <label className="grid gap-1.5 text-sm">Estoque
          <input name="stock" type="number" min={0} max={100000} defaultValue={product?.stock ?? 1} className={inputClass} />
        </label>
      </div>

      <fieldset className="grid gap-3 text-sm">
        <legend className="mb-2">Fotos (até 8, JPG/PNG/WEBP, 5 MB cada). Desmarque “Manter” para tirar uma foto.</legend>
        {product?.images.length ? (
          <div className="flex flex-wrap gap-3">
            {product.images.map((src) => (
              <label key={src} className="group relative block h-28 w-20 cursor-pointer overflow-hidden rounded-lg border border-line has-[:not(:checked)]:opacity-40">
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-background/90 px-1.5 py-1 text-[11px]">
                  <input type="checkbox" name="keep_images" value={src} defaultChecked className="accent-[#8a3b4f]" />
                  Manter
                </span>
              </label>
            ))}
          </div>
        ) : null}
        <input type="file" name="new_images" multiple accept="image/jpeg,image/png,image/webp" className="text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-accent-soft file:px-4 file:py-2 file:text-accent hover:file:bg-accent hover:file:text-white" />
      </fieldset>

      <div className="flex gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Visível na loja</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Destaque</label>
      </div>

      {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      <button disabled={pending} className="w-fit rounded-full bg-accent px-8 py-3 text-sm font-medium text-white transition hover:bg-accent-strong disabled:opacity-60">
        {pending ? "Salvando..." : "Salvar produto"}
      </button>
    </form>
  );
}
