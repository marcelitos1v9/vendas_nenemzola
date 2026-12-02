"use client";

import { useSyncExternalStore } from "react";
import { CART_MAX_ITEMS, CART_MAX_QTY, sanitizeCart, type CartLine } from "@/lib/cart";

const KEY = "zola:sacola:v1";
const EVENT = "zola:sacola";
const EMPTY: CartLine[] = [];

let cachedRaw: string | null = null;
let cachedLines: CartLine[] = EMPTY;

function read(): CartLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    cachedLines = raw ? sanitizeCart(JSON.parse(raw)) : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function write(lines: CartLine[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(sanitizeCart(lines)));
  } catch {
    // modo privado sem armazenamento: a sacola não persiste
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // outras abas
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((n, l) => n + l.qty, 0);
}

export const cart = {
  /** Retorna false se a sacola já tem o máximo de produtos diferentes */
  add(slug: string, qty = 1) {
    const lines = read();
    const existing = lines.find((l) => l.slug === slug);
    if (!existing && lines.length >= CART_MAX_ITEMS) return false;
    write(
      existing
        ? lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(CART_MAX_QTY, l.qty + qty) } : l))
        : [...lines, { slug, qty: Math.min(CART_MAX_QTY, qty) }],
    );
    return true;
  },
  setQty(slug: string, qty: number) {
    write(
      qty < 1
        ? read().filter((l) => l.slug !== slug)
        : read().map((l) => (l.slug === slug ? { ...l, qty: Math.min(CART_MAX_QTY, qty) } : l)),
    );
  },
  remove(slug: string) {
    write(read().filter((l) => l.slug !== slug));
  },
  clear() {
    write([]);
  },
};
