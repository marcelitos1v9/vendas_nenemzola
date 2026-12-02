"use client";

import { useState } from "react";
import { ProductImage } from "./product-image";

/** Foto principal + miniaturas clicáveis (antes as miniaturas pareciam botões mas não faziam nada). */
export function ProductGallery({ images, name, muted }: { images: string[]; name: string; muted?: boolean }) {
  const [active, setActive] = useState(0);
  const list = images.slice(0, 8);
  const main = list[active] ?? list[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted ring-1 ring-line/60">
        <ProductImage
          key={main}
          src={main}
          alt={list.length > 1 ? `${name}, foto ${active + 1} de ${list.length}` : name}
          priority
          muted={muted}
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5" role="group" aria-label="Fotos do produto">
          {list.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === active}
              className={`relative aspect-square overflow-hidden rounded-xl bg-muted transition ${
                i === active ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : "opacity-80 hover:opacity-100"
              }`}
            >
              <ProductImage src={src} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
