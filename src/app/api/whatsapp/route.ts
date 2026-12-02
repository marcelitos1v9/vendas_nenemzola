import { NextResponse, type NextRequest } from "next/server";
import { getProductBySlug } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { buildWhatsappUrl } from "@/lib/whatsapp";

/**
 * Redireciona para o WhatsApp com a mensagem pronta e registra o clique
 * (usado no relatório de interesse por produto).
 */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("produto") ?? "";
  const product = slug ? await getProductBySlug(slug) : null;

  const url = buildWhatsappUrl(product ?? undefined);
  if (!url) {
    // Página simples (abre em nova aba) em vez de texto cru
    return new NextResponse(UNAVAILABLE_HTML, {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  if (isSupabaseConfigured) {
    // Falha no registro não pode impedir a cliente de chegar ao WhatsApp
    await createPublicClient()
      .rpc("log_whatsapp_click", { p_product_id: product?.id ?? null })
      .then(undefined, () => undefined);
  }

  return NextResponse.redirect(url, {
    status: 303,
    headers: { "Cache-Control": "no-store" },
  });
}

const UNAVAILABLE_HTML = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>WhatsApp indisponível</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#fbf8f5;color:#1f1a17;font-family:system-ui,sans-serif;padding:24px;text-align:center">
<main style="max-width:360px"><h1 style="font-family:Georgia,serif;font-weight:400;color:#8a3b4f">Quase lá!</h1>
<p style="color:#6f6560;line-height:1.5">O WhatsApp da loja ainda está sendo configurado. Tente de novo em instantes.</p>
<p><a href="/" style="display:inline-block;margin-top:8px;padding:12px 24px;border-radius:999px;background:#8a3b4f;color:#fff;text-decoration:none">Voltar ao catálogo</a></p></main></body></html>`;
