import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";

const periods = { "7": 7, "30": 30, "90": 90, "365": 365 } as const;

type Summary = { orders_count: number; revenue_cents: number; cost_cents: number; avg_ticket_cents: number; whatsapp_clicks: number };
type Day = { day: string; orders_count: number; revenue_cents: number };
type Top = { product_name: string; quantity: number; revenue_cents: number; clicks: number };

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const { supabase } = await requireAdmin();
  const { dias } = await searchParams;
  const key = (typeof dias === "string" && dias in periods ? dias : "30") as keyof typeof periods;
  const to = new Date();
  const from = new Date(to.getTime() - periods[key] * 86400000);
  const range = { p_from: from.toISOString(), p_to: to.toISOString() };

  const [summaryRes, daysRes, topRes] = await Promise.all([
    supabase.rpc("sales_summary", range).single<Summary>(),
    supabase.rpc("sales_by_day", range),
    supabase.rpc("top_products", { ...range, p_limit: 10 }),
  ]);
  const s = summaryRes.data ?? { orders_count: 0, revenue_cents: 0, cost_cents: 0, avg_ticket_cents: 0, whatsapp_clicks: 0 };
  const days = (daysRes.data ?? []) as Day[];
  const top = (topRes.data ?? []) as Top[];
  const maxDay = Math.max(1, ...days.map((d) => Number(d.revenue_cents)));

  const cards = [
    { label: "Faturamento", value: formatPrice(Number(s.revenue_cents)) },
    { label: "Lucro estimado", value: formatPrice(Number(s.revenue_cents) - Number(s.cost_cents)) },
    { label: "Vendas", value: String(s.orders_count) },
    { label: "Ticket médio", value: formatPrice(Number(s.avg_ticket_cents)) },
    { label: "Cliques no WhatsApp", value: String(s.whatsapp_clicks) },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Relatório de vendas</h1>
        <div className="flex gap-2 text-sm">
          {Object.keys(periods).map((p) => (
            <Link key={p} href={`/admin?dias=${p}`} aria-current={p === key ? "page" : undefined} className={`rounded-full border px-4 py-1.5 transition ${p === key ? "border-accent bg-accent text-white" : "border-line hover:border-accent/40 hover:text-accent"}`}>
              {p} dias
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-xs text-soft">{c.label}</p>
            <p className="mt-2 text-xl font-semibold">{c.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-6 font-medium">Faturamento por dia</h2>
        {days.length === 0 ? (
          <p className="text-sm text-soft">Nenhuma venda paga no período. Registre vendas em “Vendas”.</p>
        ) : (
          <div className="flex h-48 items-end gap-1">
            {days.map((d) => (
              <div key={d.day} className="group relative flex-1" title={`${new Date(d.day + "T12:00:00").toLocaleDateString("pt-BR")}: ${formatPrice(Number(d.revenue_cents))}`}>
                <div className="rounded-t bg-accent/80 transition group-hover:bg-accent" style={{ height: `${(Number(d.revenue_cents) / maxDay) * 100}%`, minHeight: 4 }} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 font-medium">Produtos mais vendidos</h2>
        {top.length === 0 ? (
          <p className="text-sm text-soft">Sem dados no período.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-soft">
              <tr><th className="py-2 font-normal">Produto</th><th className="font-normal">Qtd.</th><th className="font-normal">Faturamento</th><th className="font-normal">Cliques</th></tr>
            </thead>
            <tbody>
              {top.map((t, i) => (
                <tr key={`${i}-${t.product_name}`} className="border-t border-line">
                  <td className="py-2.5">{t.product_name}</td>
                  <td>{t.quantity}</td>
                  <td>{formatPrice(Number(t.revenue_cents))}</td>
                  <td>{t.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
