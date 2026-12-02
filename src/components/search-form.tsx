"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { CloseIcon, SearchIcon } from "./icons";

/** Mantém o termo no campo depois da busca e mostra quando está buscando. */
export function SearchForm() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get("q") ?? "";
  const [value, setValue] = useState(initial.slice(0, 60));
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = value.trim();
    startTransition(() => router.push(q ? `/busca?q=${encodeURIComponent(q)}` : "/busca"));
  }

  return (
    <form action="/busca" role="search" onSubmit={submit} className="relative">
      <label htmlFor="q" className="sr-only">Buscar produtos</label>
      <SearchIcon className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-soft" />
      <input
        id="q"
        type="search"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={60}
        placeholder="Perfume, batom, hidratante..."
        autoFocus={!initial}
        autoComplete="off"
        enterKeyHint="search"
        className="w-full rounded-full border border-line bg-surface py-4 pl-13 pr-32 text-base outline-none transition placeholder:text-soft/70 focus:border-accent focus:ring-4 focus:ring-accent-soft [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        {value && (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="Limpar busca"
            className="rounded-full p-2 text-soft transition hover:bg-muted hover:text-foreground"
          >
            <CloseIcon />
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-strong disabled:opacity-70"
        >
          {pending ? "Buscando..." : "Buscar"}
        </button>
      </div>
    </form>
  );
}
