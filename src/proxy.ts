import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Roda antes das páginas /admin: renova a sessão do Supabase e manda
 * para o login quem não estiver autenticado. A checagem de "é admin"
 * acontece de novo no servidor (requireAdmin) e no banco (RLS).
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = request.nextUrl.pathname === "/admin/login";

  if (!url || !key) {
    return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims?.sub);

  if (!loggedIn && !isLogin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  // Com ?erro=... (conta sem acesso ao painel) a página de login precisa abrir,
  // senão login -> /admin -> requireAdmin -> login vira um loop de redirecionamento.
  if (loggedIn && isLogin && !request.nextUrl.searchParams.has("erro")) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
