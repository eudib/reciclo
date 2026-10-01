import { createClient } from "@supabase/supabase-js";

/*
 * Cliente único do Supabase, usado tanto no navegador quanto no servidor.
 * A URL e a chave publishable são públicas por natureza (vão para o navegador);
 * quem protege os dados são as regras de RLS criadas no painel do Supabase.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local. Veja o .env.example."
  );
}

export const supabase = createClient(url, anonKey);
