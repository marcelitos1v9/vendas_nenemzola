"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { supabaseUrl } from "@/lib/env";
import { parsePriceToCents, slugify } from "@/lib/format";

export type FormState = { error?: string; ok?: boolean };

const uuid = z.uuid();
const LOCAL_IMAGE = /^\/produtos\/[a-z0-9]+(?:-[a-z0-9]+)*\/\d{1,2}\.webp$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Confere o tipo real do arquivo pelos primeiros bytes, não pelo nome
function detectImageType(buf: Uint8Array): "jpg" | "png" | "webp" | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) return "webp";
  return null;
}

const priceField = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (v === "") return null;
    const cents = parsePriceToCents(v);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: "Preço inválido" });
      return z.NEVER;
    }
    return cents;
  });

const productSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome").max(120),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(4000).default(""),
  brand: z.string().trim().max(80).optional(),
  category_id: z.union([uuid, z.literal("")]).optional(),
  price: priceField,
  compare_at_price: priceField,
  cost: priceField,
  stock: z.coerce.number().int().min(0).max(100000),
  featured: z.boolean(),
  active: z.boolean(),
  keep_images: z.array(z.string().max(500)).max(8),
});

export async function saveProduct(
  productId: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase } = await requireAdmin();
  if (productId !== null && !uuid.safeParse(productId).success) return { error: "Produto inválido" };

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") ?? "",
    brand: formData.get("brand") || undefined,
    category_id: formData.get("category_id") ?? "",
    price: formData.get("price") ?? "",
    compare_at_price: formData.get("compare_at_price") ?? "",
    cost: formData.get("cost") ?? "",
    stock: formData.get("stock") || 0,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
    keep_images: formData.getAll("keep_images"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const d = parsed.data;
  if (d.price === null) return { error: "Informe o preço" };

  // Só aceitamos imagens que já estão no nosso bucket
  // (origin normaliza a URL: uma "/" no fim da variável apagava todas as fotos ao editar)
  const bucketPrefix = `${new URL(supabaseUrl!).origin}/storage/v1/object/public/product-images/`;
  // ...ou fotos que vêm junto com o site (public/produtos/<slug>/<n>.webp, cadastradas por script)
  const images = [
    ...new Set(d.keep_images.filter((u) => u.startsWith(bucketPrefix) || LOCAL_IMAGE.test(u))),
  ];

  // Fotos atuais, para apagar do Storage as que a admin desmarcou
  let previousImages: string[] = [];
  if (productId) {
    const { data: current } = await supabase.from("products").select("images").eq("id", productId).maybeSingle();
    if (!current) return { error: "Produto não encontrado" };
    previousImages = current.images ?? [];
  }

  const files = formData.getAll("new_images").filter((f): f is File => f instanceof File && f.size > 0);
  if (images.length + files.length > 8) return { error: "Máximo de 8 fotos por produto" };

  for (const file of files) {
    if (file.size > MAX_IMAGE_BYTES) return { error: "Cada foto pode ter no máximo 5 MB" };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = detectImageType(bytes);
    if (!ext) return { error: "Envie fotos em JPG, PNG ou WEBP" };
    const path = `${randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, bytes, { contentType: ext === "jpg" ? "image/jpeg" : `image/${ext}`, upsert: false });
    if (error) return { error: "Não foi possível enviar a foto" };
    images.push(supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl);
  }

  const row = {
    name: d.name,
    slug: slugify(d.slug || d.name),
    description: d.description,
    brand: d.brand || null,
    category_id: d.category_id || null,
    price_cents: d.price,
    compare_at_price_cents: d.compare_at_price,
    cost_cents: d.cost,
    stock: d.stock,
    featured: d.featured,
    active: d.active,
    images,
  };
  if (!row.slug) return { error: "Nome inválido" };

  const { error } = productId
    ? await supabase.from("products").update(row).eq("id", productId)
    : await supabase.from("products").insert(row);
  if (error) {
    return { error: error.code === "23505" ? "Já existe um produto com esse endereço (slug)" : "Não foi possível salvar" };
  }

  // Remove do Storage as fotos tiradas do produto (só depois de salvar com sucesso)
  const removed = previousImages
    .filter((u) => !images.includes(u) && u.startsWith(bucketPrefix))
    .map((u) => decodeURIComponent(u.slice(bucketPrefix.length)))
    .filter((path) => /^[a-zA-Z0-9-]+\.(jpg|png|webp)$/.test(path));
  if (removed.length) {
    await supabase.storage.from("product-images").remove(removed).then(undefined, () => undefined);
  }

  updateTag(CATALOG_TAG);
  redirect("/admin/produtos");
}

export async function deleteProduct(productId: string) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(productId).success) return;
  // Desativa em vez de apagar, para manter o histórico de vendas
  await supabase.from("products").update({ active: false }).eq("id", productId);
  updateTag(CATALOG_TAG);
  redirect("/admin/produtos");
}

const categorySchema = z.object({ name: z.string().trim().min(1).max(80) });

export async function createCategory(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const parsed = categorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: "Nome inválido" };
  const slug = slugify(parsed.data.name);
  if (!slug) return { error: "Nome inválido" };
  const { error } = await supabase.from("categories").insert({ name: parsed.data.name, slug });
  if (error) return { error: error.code === "23505" ? "Categoria já existe" : "Não foi possível salvar" };
  updateTag(CATALOG_TAG);
  return { ok: true };
}

const orderSchema = z.object({
  customer_name: z.string().trim().max(120),
  customer_phone: z.string().trim().max(20).regex(/^[\d\s()+-]*$/, "Telefone inválido"),
  channel: z.enum(["whatsapp", "site", "presencial"]),
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]),
  discount: priceField,
  shipping: priceField,
  notes: z.string().trim().max(2000),
  payment_method: z.enum(["pix", "cartao", "dinheiro"]),
  items: z
    .array(z.object({ product_id: uuid, quantity: z.coerce.number().int().min(1).max(999) }))
    .min(1, "Adicione pelo menos um produto")
    .max(50),
});

export async function createOrder(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const productIds = formData.getAll("product_id");
  const quantities = formData.getAll("quantity");
  const parsed = orderSchema.safeParse({
    customer_name: formData.get("customer_name") ?? "",
    customer_phone: formData.get("customer_phone") ?? "",
    channel: formData.get("channel"),
    status: formData.get("status"),
    discount: formData.get("discount") ?? "",
    shipping: formData.get("shipping") ?? "",
    notes: formData.get("notes") ?? "",
    payment_method: formData.get("payment_method") ?? "pix",
    items: productIds
      .map((id, i) => ({ product_id: id, quantity: quantities[i] }))
      .filter((it) => it.product_id),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const d = parsed.data;

  const { data: orderId, error } = await supabase.rpc("create_order", {
    p_items: d.items,
    p_customer_name: d.customer_name,
    p_customer_phone: d.customer_phone,
    p_channel: d.channel,
    p_status: d.status,
    p_discount_cents: d.discount ?? 0,
    p_shipping_cents: d.shipping ?? 0,
    p_notes: d.notes,
  });
  if (error) return { error: "Não foi possível registrar a venda" };

  // Guarda a forma de pagamento no registro de pagamento criado pela função
  if (typeof orderId === "string") {
    await supabase.from("payments").update({ method: d.payment_method }).eq("order_id", orderId).eq("provider", "manual");
  }

  updateTag(CATALOG_TAG); // estoque mudou
  redirect("/admin/pedidos");
}

const statusSchema = z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]);

export async function updateOrderStatus(orderId: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  const status = statusSchema.safeParse(formData.get("status"));
  if (!uuid.safeParse(orderId).success || !status.success) return;
  await supabase.from("orders").update({ status: status.data }).eq("id", orderId);
  updateTag(CATALOG_TAG); // cancelar/reabrir uma venda devolve/baixa o estoque
  redirect("/admin/pedidos");
}
