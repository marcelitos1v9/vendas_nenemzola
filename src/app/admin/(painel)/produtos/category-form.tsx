"use client";

import { useActionState } from "react";
import { createCategory, type FormState } from "@/app/admin/actions";
import { inputClass } from "@/lib/admin-labels";

export function CategoryForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createCategory, {});
  return (
    <form action={action} className="flex gap-2">
      <input name="name" required maxLength={80} placeholder="Ex.: Perfumes" className={inputClass} />
      <button disabled={pending} className="shrink-0 rounded-full bg-accent px-5 text-sm text-white transition hover:bg-accent-strong disabled:opacity-60">Criar</button>
      {state.error && <p className="text-sm text-accent">{state.error}</p>}
      {state.ok && <p className="text-sm text-whatsapp">Criada!</p>}
    </form>
  );
}
