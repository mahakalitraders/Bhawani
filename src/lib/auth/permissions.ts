import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/session";

/** Fetch permission keys for current user. Owner = all. */
export async function getPermissionKeys(): Promise<Set<string>> {
  const profile = await getCurrentProfile();
  if (!profile?.is_active) return new Set();
  if (profile.is_owner) return new Set(["*"]);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return new Set();
  const { data } = await supabase
    .from("user_roles")
    .select("role_id, roles:role_id(role_permissions(permissions:permission_id(key)))")
    .eq("user_id", profile.id);
  const keys = new Set<string>();
  for (const row of (data ?? []) as unknown as Array<{
    roles?: { role_permissions?: Array<{ permissions?: { key?: string } } > } | null;
  }>) {
    for (const rp of row.roles?.role_permissions ?? []) {
      if (rp.permissions?.key) keys.add(rp.permissions.key);
    }
  }
  return keys;
}

export async function hasPermission(key: string): Promise<boolean> {
  const keys = await getPermissionKeys();
  return keys.has("*") || keys.has(key);
}

/** Server-side guard. Call at top of every privileged Server Action / admin page. */
export async function requirePermission(key: string) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/admin");
  if (!profile.is_active) redirect("/account?error=account_inactive");
  const ok = await hasPermission(key);
  if (!ok) redirect("/admin?error=forbidden");
  return profile;
}

export async function requireStaff() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/admin");
  if (profile.is_owner) return profile;
  const keys = await getPermissionKeys();
  if (keys.size === 0) redirect("/account?error=staff_only");
  return profile;
}

export async function audit(
  action: string,
  entityType: string,
  entityId?: string | null,
  metadata: Record<string, unknown> = {},
) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  const profile = await getCurrentProfile().catch(() => null);
  await supabase.from("audit_logs").insert({
    actor_id: profile?.id ?? null,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    metadata,
  });
}

export async function notifyUser(userId: string, title: string, body: string, type = "info") {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  await supabase.from("notifications").insert({ user_id: userId, title, body, type });
}

export function slugify(input: string): string {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "item";
}

export function normalizeIndianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0") ? digits.slice(1)
    : digits;
  return /^[6-9][0-9]{9}$/.test(ten) ? ten : null;
}
