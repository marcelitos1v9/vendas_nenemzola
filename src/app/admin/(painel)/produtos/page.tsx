import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { displayPrice } from "@/lib/format";
import { CategoryForm } from "./category-form";

export default async function ProductsAdmin() {
  const { supabase } = await requireAdmin();
  const { data: products } = await supabase
    .from("products")
    .select("id, name, price_cents, stock, active, featured, categories(name)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Produtos</h1>
        <Link href="/admin/produtos/novo" className="rounded-full bg-accent px-5 py-2.5 text-sm text-white transition hover:bg-accent-strong">Novo produto</Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="text-left text-soft">
            <tr><th className="p-4 font-normal">Nome</th><th className="font-normal">Categoria</th><th className="font-normal">Preço</th><th className="font-normal">Estoque</th><th className="font-normal">Status</th></tr>
          </thead>
          <tbody>
            {(products ?? []).map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="p-4"><Link href={`/admin/produtos/${p.id}`} className="hover:underline">{p.name}</Link>{p.featured && <span className="ml-2 text-xs text-accent">destaque</span>}</td>
                <td>{(p.categories as unknown as { name: string } | null)?.name ?? "-"}</td>
                <td>{displayPrice(p.price_cents)}</td>
                <td>{p.stock}</td>
                <td>{p.active ? "Visível" : <span className="text-soft">Oculto</span>}</td>
              </tr>
            ))}
            {!products?.length && <tr><td colSpan={5} className="p-8 text-center text-soft">Nenhum produto ainda.</td></tr>}
          </tbody>
        </table>
      </div>

      <section className="max-w-md rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 font-medium">Nova categoria</h2>
        <CategoryForm />
      </section>
    </div>
  );
}
