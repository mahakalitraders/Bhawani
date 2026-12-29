import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface SessionProfile {
  id: string;
  email: string;
  full_name: string | null;
  is_owner: boolean;
  is_active: boolean;
}

/**
 * Server-side helper: returns the currently authenticated user + profile,
 * or null if unauthenticated or Supabase is not yet configured.
 */
export async function getCurrentUser(): Promise<{ id: string; email: string | null } | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;
  return { id: user.id, email: user.email ?? null };
}

export async function getCurrentProfile(): Promise<SessionProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, email, full_name, is_owner, is_active")
    .eq("id", user.id)
    .maybeSingle();

  return (data as SessionProfile | null) ?? null;
}

/** Permission keys for a user id (used by admin layout guard). */
export async function getPermissionKeysSafe(userId: string): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("user_roles")
    .select("role_id, roles:role_id(role_permissions(permissions:permission_id(key)))")
    .eq("user_id", userId);
  const keys: string[] = [];
  for (const row of (data ?? []) as unknown as Array<{ roles?: { role_permissions?: Array<{ permissions?: { key?: string } } > } | null }>) {
    for (const rp of row.roles?.role_permissions ?? []) if (rp.permissions?.key) keys.push(rp.permissions.key);
  }
  return keys;
}

export async function getRetailerForUser(userId: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("retailer_profiles").select("*").eq("user_id", userId).maybeSingle();
  return data;
}
