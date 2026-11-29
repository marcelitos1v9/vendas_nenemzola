import Image from "next/image";

export function ProductImage({
  src,
  alt,
  priority,
  sizes,
}: {
  src?: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-accent-soft">
        <span className="font-display text-5xl text-accent/40">{alt.charAt(0)}</span>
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
      className="object-cover transition duration-500 group-hover:scale-105"
    />
  );
}
