"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Category } from "@/lib/types";

const base =
  "relative shrink-0 rounded-full px-3 py-1.5 transition-colors hover:bg-accent-soft hover:text-accent";

/** Menu de categorias com a categoria atual marcada (aria-current). */
export function CategoryNav({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  return <CategoryLinks categories={categories} current={pathname} />;
}

export function CategoryLinks({ categories, current }: { categories: Category[]; current?: string }) {
  const items = [{ href: "/", label: "Tudo" }, ...categories.map((c) => ({ href: `/categoria/${c.slug}`, label: c.name }))];
  return (
    <nav
      aria-label="Categorias"
      data-tour="categorias"
      className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-3 text-sm"
    >
      {items.map((item) => {
        const active = current === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`${base} ${active ? "bg-accent-soft font-medium text-accent" : "text-soft"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
