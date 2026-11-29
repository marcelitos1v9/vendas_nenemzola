import Link from "next/link";
import { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../login/actions";

export const instant = false;

async function Guard({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-sm">
          <Link href="/admin" className="font-display text-xl">{siteConfig.name}</Link>
          <nav className="flex gap-5 text-soft">
            <Link href="/admin" className="hover:text-foreground">Relatórios</Link>
            <Link href="/admin/produtos" className="hover:text-foreground">Produtos</Link>
            <Link href="/admin/pedidos" className="hover:text-foreground">Vendas</Link>
            <Link href="/" target="_blank" className="hover:text-foreground">Ver loja</Link>
          </nav>
          <form action={logout} className="ml-auto">
            <button className="text-soft hover:text-foreground">Sair</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Suspense fallback={<p className="text-soft">Carregando...</p>}>
          <Guard>{children}</Guard>
        </Suspense>
      </main>
    </div>
  );
}
