import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/**
 * Server Supabase client (anon key, RLS-enforced, user session from cookies).
 * Used in Server Components, Route Handlers and Server Actions.
 * setAll attempts to persist refreshed cookies; in Server Components
 * Next.js throws on cookie writes — caught and ignored (middleware refreshes).
 */
export async function createSupabaseServerClient() {
  if (!env.isSupabaseConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(env.supabaseUrl!, env.supabaseAnonKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component (read-only cookies) — middleware handles refresh.
        }
      },
    },
  });
}
