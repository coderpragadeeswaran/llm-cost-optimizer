import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/**
 * Server-side Supabase client using the service role key, or null when
 * Supabase isn't configured (local dev without keys). Never import this from
 * a client component: the key would end up in the browser bundle.
 */
export function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return (client = null);
  try {
    client = createClient(url, key, { auth: { persistSession: false } });
  } catch (error) {
    // A mistyped SUPABASE_URL used to fail the whole build. Run without
    // saving instead, and say why in the logs.
    console.error("Supabase is switched off, the settings look wrong:", error);
    client = null;
  }
  return client;
}
