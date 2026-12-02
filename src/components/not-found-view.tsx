import Link from "next/link";
import { Monogram } from "./logo";

export function NotFoundView() {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <Monogram className="h-20 w-auto opacity-90" />
      <h1 className="mt-6 font-display text-3xl sm:text-4xl">Não encontramos esta página</h1>
      <p className="mt-3 max-w-sm text-soft">
        O link pode estar incompleto ou o produto saiu do catálogo. Que tal dar uma olhada no que temos agora?
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-strong">
          Ver o catálogo
        </Link>
        <Link href="/busca" className="rounded-full border border-line bg-surface px-6 py-3 text-sm font-medium transition hover:border-accent/40 hover:text-accent">
          Buscar um produto
        </Link>
      </div>
    </div>
  );
}
