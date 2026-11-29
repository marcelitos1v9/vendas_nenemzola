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
    return new NextResponse("WhatsApp ainda não configurado.", { status: 503 });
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
