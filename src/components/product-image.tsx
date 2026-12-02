import Image from "next/image";

export function ProductImage({
  src,
  alt,
  priority,
  sizes,
  muted,
}: {
  src?: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  /** Produto esgotado: foto mais apagada */
  muted?: boolean;
}) {
  if (!src) {
    // Sem foto: arco da marca com a inicial, em vez de um quadrado vazio
    return (
      <div role="img" aria-label={alt} className="flex h-full w-full items-end justify-center bg-gradient-to-b from-muted to-accent-soft">
        <div className="flex h-3/4 w-3/5 items-center justify-center rounded-t-full bg-background/60">
          <span aria-hidden className="font-display text-5xl text-rose">{alt.charAt(0).toLowerCase()}</span>
        </div>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover transition duration-500 group-hover:scale-[1.04] ${muted ? "opacity-60 grayscale-[40%]" : ""}`}
    />
  );
}
