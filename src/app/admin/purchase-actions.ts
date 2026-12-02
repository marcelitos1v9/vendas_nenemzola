"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { parsePriceToCents, slugify } from "@/lib/format";
import { suggestedPriceCents } from "@/lib/pricing";
import type { FormState } from "./actions";

const uuid = z.uuid();
const money = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (v === "") return 0;
    const cents = parsePriceToCents(v);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: `Valor inválido: ${v}` });
      return z.NEVER;
    }
    return cents;
  });

const itemSchema = z.union([
  z.object({ product_id: uuid }),
  z.object({
    new_product: z.object({
      name: z.string().trim().min(1, "Informe o nome do produto novo").max(120),
      brand: z.string().trim().max(80),
      slug: z.string().min(1, "Nome do produto novo inválido"),
    }),
  }),
]).and(
  z.object({
    description: z.string().trim().max(200),
    quantity: z.coerce.number().int().min(1, "Quantidade mínima é 1").max(999),
    unit_price_cents: money,
    units_per_pack: z.coerce.number().int().min(1).max(100),
  }),
);

const purchaseSchema = z.object({
  supplier_name: z.string().trim().min(1, "Informe o fornecedor").max(120),
  supplier_website: z.string().trim().max(200),
  supplier_order_ref: z.string().trim().max(60),
  ordered_at: z.union([z.iso.date(), z.literal("")]),
  shipping: money,
  discount: money,
  other: money,
  notes: z.string().trim().max(2000),
  receive_now: z.boolean(),
  items: z.array(itemSchema).min(1, "Adicione pelo menos um item").max(100),
});

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

export async function createPurchase(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const rows = formData.getAll("row").map(str);
  const parsed = purchaseSchema.safeParse({
    supplier_name: str(formData.get("supplier_name")),
    supplier_website: str(formData.get("supplier_website")),
    supplier_order_ref: str(formData.get("supplier_order_ref")),
    ordered_at: str(formData.get("ordered_at")),
    shipping: str(formData.get("shipping")),
    discount: str(formData.get("discount")),
    other: str(formData.get("other")),
    notes: str(formData.get("notes")),
    receive_now: formData.get("receive_now") === "on",
    items: rows
      .filter((k) => /^\d{1,16}$/.test(k))
      .map((k) => {
        const f = (n: string) => str(formData.get(`it_${k}_${n}`));
        const product = f("product");
        const base = {
          description: f("description"),
          quantity: f("qty"),
          unit_price_cents: f("price"),
          units_per_pack: f("pack") || "1",
        };
        return product === "new"
          ? { ...base, new_product: { name: f("new_name"), brand: f("new_brand"), slug: slugify(f("new_name")) } }
          : { ...base, product_id: product };
      }),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const d = parsed.data;

  const { data: id, error } = await supabase.rpc("create_purchase", {
    p_supplier_name: d.supplier_name,
    p_supplier_website: d.supplier_website,
    p_supplier_order_ref: d.supplier_order_ref,
    p_ordered_at: d.ordered_at || null,
    p_shipping_cents: d.shipping,
    p_discount_cents: d.discount,
    p_other_cents: d.other,
    p_notes: d.notes,
    p_items: d.items,
  });
  if (error || typeof id !== "string") return { error: "Não foi possível salvar a entrada" };

  if (d.receive_now) {
    const { error: recvError } = await supabase.rpc("receive_purchase", { p_purchase_id: id });
    if (recvError) redirect(`/admin/entradas/${id}?erro=receber`);
    updateTag(CATALOG_TAG); // estoque mudou
  }
  redirect(`/admin/entradas/${id}`);
}

export async function receivePurchase(id: string) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(id).success) return;
  const { error } = await supabase.rpc("receive_purchase", { p_purchase_id: id });
  if (error) redirect(`/admin/entradas/${id}?erro=receber`);
  updateTag(CATALOG_TAG);
  redirect(`/admin/entradas/${id}`);
}

export async function cancelPurchase(id: string) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(id).success) return;
  await supabase.rpc("cancel_purchase", { p_purchase_id: id });
  redirect(`/admin/entradas/${id}`);
}

/** Coloca o preço sugerido nos produtos desta entrada que ainda estão sem preço. */
export async function applySuggestedPrices(id: string) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(id).success) return;
  const { data: items } = await supabase
    .from("purchase_items")
    .select("products(id, price_cents, cost_cents)")
    .eq("purchase_id", id);
  type P = { id: string; price_cents: number; cost_cents: number | null };
  const products = new Map<string, P>();
  for (const it of items ?? []) {
    const p = it.products as unknown as P | null;
    if (p && p.price_cents === 0 && p.cost_cents) products.set(p.id, p);
  }
  for (const p of products.values()) {
    await supabase.from("products").update({ price_cents: suggestedPriceCents(p.cost_cents!) }).eq("id", p.id).eq("price_cents", 0);
  }
  updateTag(CATALOG_TAG);
  redirect(`/admin/entradas/${id}?precos=${products.size}`);
}
