"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: initialError });
  return (
    <form action={action} className="space-y-4">
      <input name="email" type="email" required autoComplete="email" placeholder="E-mail" aria-label="E-mail" className="w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent-soft" />
      <input name="password" type="password" required minLength={8} autoComplete="current-password" placeholder="Senha" aria-label="Senha" className="w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent-soft" />
      {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-accent px-6 py-3 font-medium text-white transition hover:bg-accent-strong disabled:opacity-60">
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
