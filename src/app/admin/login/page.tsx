import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar", robots: { index: false, follow: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { erro } = await searchParams;
  return <LoginForm initialError={erro === "acesso" ? "Esta conta não tem acesso ao painel." : undefined} />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Image src="/brand/zola-logo-vinho.svg" alt={siteConfig.name} width={390} height={307} priority className="mx-auto mb-2 h-24 w-auto" />
        <p className="mb-8 text-center text-sm text-soft">Painel administrativo</p>
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
