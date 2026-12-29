"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";

/**
 * Browser Supabase client (anon key, RLS-enforced).
 * Safe to use in client components. Returns null when Supabase is not
 * configured so the UI can render its "not configured" state instead of
 * crashing.
 */
export function createSupabaseBrowserClient() {
  if (!env.isSupabaseConfigured) return null;
  return createBrowserClient(env.supabaseUrl!, env.supabaseAnonKey!);
}
