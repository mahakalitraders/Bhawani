import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Admin Supabase client (service-role key, BYPASSES RLS).
 *
 * ⚠️  Server-only. Never import from a client component.
 * Use only for privileged operations that cannot be expressed as RLS
 * policies (owner setup, KYC signed URLs, invoice generation, etc.).
 * Every use must be audited (Phase 2+).
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  if (!env.supabaseUrl || !env.serviceRoleKey) return null;
  return createClient(env.supabaseUrl, env.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
