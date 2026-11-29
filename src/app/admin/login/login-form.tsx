"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: initialError });
  return (
    <form action={action} className="space-y-4">
      <input name="email" type="email" required autoComplete="email" placeholder="E-mail" className="w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none focus:border-foreground" />
      <input name="password" type="password" required minLength={8} autoComplete="current-password" placeholder="Senha" className="w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none focus:border-foreground" />
      {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-foreground px-6 py-3 font-medium text-background disabled:opacity-60">
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
