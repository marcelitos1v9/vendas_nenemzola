import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getCategories } from "@/lib/catalog";

export async function Header() {
  const categories = await getCategories();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="font-display text-2xl tracking-tight">
          {siteConfig.name}
        </Link>
        <Link
          href="/busca"
          aria-label="Buscar produtos"
          className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-soft transition hover:border-foreground/30"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="hidden sm:inline">Buscar</span>
        </Link>
      </div>
      <nav aria-label="Categorias" className="no-scrollbar mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 pb-3 text-sm">
        <Link href="/" className="shrink-0 text-soft hover:text-foreground">Tudo</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/categoria/${c.slug}`} className="shrink-0 text-soft hover:text-foreground">
            {c.name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
