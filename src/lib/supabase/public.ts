import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Cliente sem sessão (papel "anon"). Só enxerga o que as regras RLS
 * liberam para o público. Usado no catálogo, que pode ficar em cache.
 */
export function createPublicClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase não configurado");
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
