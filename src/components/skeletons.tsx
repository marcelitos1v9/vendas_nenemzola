export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div role="status" aria-label="Carregando produtos" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden>
          <div className="skeleton aspect-[4/5] rounded-2xl" />
          <div className="skeleton mt-3 h-4 w-3/4 rounded-full" />
          <div className="skeleton mt-2 h-4 w-1/3 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Mesmo desenho da página de produto: galeria à esquerda, preço e botão à direita. */
export function ProductSkeleton() {
  return (
    <div role="status" aria-label="Carregando produto">
      <div className="skeleton my-5 h-4 w-48 rounded-full" />
      <div className="grid gap-8 md:grid-cols-2 md:gap-12" aria-hidden>
        <div className="space-y-3">
          <div className="skeleton aspect-[4/5] rounded-3xl" />
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="skeleton aspect-square rounded-xl" />
            ))}
          </div>
        </div>
        <div>
          <div className="skeleton h-3 w-20 rounded-full" />
          <div className="skeleton mt-3 h-9 w-4/5 rounded-xl" />
          <div className="skeleton mt-2 h-9 w-1/2 rounded-xl" />
          <div className="skeleton mt-6 h-7 w-32 rounded-full" />
          <div className="skeleton mt-10 h-14 w-full rounded-full" />
          <div className="skeleton mx-auto mt-3 h-3 w-3/4 rounded-full" />
          <div className="mt-10 space-y-2 border-t border-line pt-6">
            <div className="skeleton h-4 w-32 rounded-full" />
            <div className="skeleton h-3 w-full rounded-full" />
            <div className="skeleton h-3 w-11/12 rounded-full" />
            <div className="skeleton h-3 w-2/3 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div role="status" aria-label="Carregando categoria" className="py-10">
      <div aria-hidden className="mb-8">
        <div className="skeleton h-10 w-56 rounded-xl" />
        <div className="skeleton mt-3 h-4 w-24 rounded-full" />
      </div>
      <GridSkeleton />
    </div>
  );
}
