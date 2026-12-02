"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CART_MAX_QTY } from "@/lib/cart";
import { cart, cartCount, useCart } from "./cart-store";
import { BagIcon, CheckIcon, MinusIcon, PlusIcon } from "./icons";

/** Botão da sacola no topo, com o número de itens. */
export function CartButton({ className }: { className: string }) {
  const count = cartCount(useCart());
  return (
    <Link href="/sacola" data-tour="sacola" className={`relative ${className}`} aria-label={count ? `Sacola, ${count} ${count === 1 ? "item" : "itens"}` : "Sacola vazia"}>
      <BagIcon />
      <span className="hidden sm:inline" aria-hidden>Sacola</span>
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-white ring-2 ring-background"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

export function QtyStepper({
  value,
  onChange,
  label,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  size?: "sm" | "md";
}) {
  const btn = `flex items-center justify-center rounded-full text-soft transition hover:bg-accent-soft hover:text-accent disabled:opacity-30 disabled:hover:bg-transparent ${
    size === "sm" ? "h-8 w-8" : "h-11 w-11"
  }`;
  return (
    <div role="group" aria-label={label} className="flex shrink-0 items-center rounded-full border border-line bg-surface p-0.5">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuir quantidade">
        <MinusIcon />
      </button>
      <span aria-live="polite" className={`text-center font-medium tabular-nums ${size === "sm" ? "w-6 text-sm" : "w-8"}`}>
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= CART_MAX_QTY} aria-label="Aumentar quantidade">
        <PlusIcon />
      </button>
    </div>
  );
}

/** Quantidade + "Adicionar à sacola", com confirmação visível e anunciada. */
export function AddToCart({ slug, name, compact }: { slug: string; name: string; compact?: boolean }) {
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "added" | "full">("idle");
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function add() {
    const ok = cart.add(slug, qty);
    setStatus(ok ? "added" : "full");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 4000);
    if (ok) setQty(1);
  }

  const added = status === "added";
  const button = (
    <button
      type="button"
      onClick={add}
      data-tour="adicionar"
      className={`flex flex-1 items-center justify-center gap-2 rounded-full font-medium text-white shadow-sm shadow-accent/30 transition active:scale-[0.98] ${
        added ? "bg-accent-strong" : "bg-accent hover:bg-accent-strong"
      } ${compact ? "px-4 py-3 text-sm" : "px-6 py-3.5"}`}
    >
      {added ? <CheckIcon className="h-5 w-5" /> : <BagIcon className="h-5 w-5" />}
      {added ? "Na sacola" : compact ? "Adicionar" : "Adicionar à sacola"}
    </button>
  );

  if (compact) return button;

  return (
    <div>
      <div className="flex gap-3">
        <QtyStepper value={qty} onChange={setQty} label={`Quantidade de ${name}`} />
        {button}
      </div>
      <p role="status" className="mt-2 min-h-5 text-center text-sm">
        {added && (
          <>
            Adicionado à sacola.{" "}
            <Link href="/sacola" className="font-medium text-accent underline underline-offset-2">Ver sacola</Link>
          </>
        )}
        {status === "full" && <span className="text-accent">Sua sacola já tem o máximo de produtos diferentes.</span>}
      </p>
    </div>
  );
}
