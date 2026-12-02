"use client";

import Link from "next/link";

/** Falha ao carregar (ex.: banco fora do ar). Sem detalhes técnicos para a cliente. */
export default function StoreError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center py-20 text-center">
      <div aria-hidden className="h-16 w-12 rounded-t-full bg-accent-soft" />
      <h1 className="mt-6 font-display text-3xl">Ops, algo não carregou</h1>
      <p className="mt-3 max-w-sm text-soft">Pode ser a conexão. Tente de novo em instantes.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-strong">
          Tentar de novo
        </button>
        <Link href="/" className="rounded-full border border-line bg-surface px-6 py-3 text-sm font-medium transition hover:text-accent">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
