import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20).optional(),
});

const parsed = publicSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
  NEXT_PUBLIC_SUPABASE_ANON_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
});

if (!parsed.success) {
  throw new Error(
    "Variáveis do Supabase inválidas: " + z.prettifyError(parsed.error),
  );
}

export const supabaseUrl = parsed.data.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Sem Supabase configurado, o site roda com produtos de demonstração. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
