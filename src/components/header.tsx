import Link from "next/link";
import { Suspense } from "react";
import { getCategories } from "@/lib/catalog";
import { CategoryLinks, CategoryNav } from "./category-nav";
import { CartButton } from "./cart-ui";
import { HelpIcon, SearchIcon } from "./icons";
import { Logo } from "./logo";

const pill =
  "flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-sm text-soft transition hover:border-accent/40 hover:text-accent active:scale-[0.97] sm:px-4";

export async function Header() {
  const categories = await getCategories();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link href="/" aria-label="Zola Beauty, página inicial" className="-ml-1 rounded-lg p-1">
            <Logo className="h-8 w-auto sm:h-9" />
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/busca" data-tour="busca" className={pill}>
              <SearchIcon />
              <span className="hidden sm:inline">Buscar</span>
              <span className="sr-only sm:hidden">Buscar produtos</span>
            </Link>
            <CartButton className={pill} />
            <Link href="/ajuda" data-tour="ajuda" className={pill}>
              <HelpIcon />
              <span className="hidden md:inline">Como comprar</span>
              <span className="sr-only md:hidden">Ajuda: como comprar</span>
            </Link>
          </div>
        </div>
        <Suspense fallback={<CategoryLinks categories={categories} />}>
          <CategoryNav categories={categories} />
        </Suspense>
      </div>
    </header>
  );
}
