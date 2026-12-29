/**
 * Centralised environment access.
 *
 * The app must build and render even when env vars are missing (e.g. a fresh
 * Vercel preview before the Supabase integration is attached), so every
 * accessor is lazy and nullable. Server-only keys are never exported to the
 * client bundle — they are only read inside server modules.
 */

function read(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim().length > 0 ? v : undefined;
}

export const env = {
  get supabaseUrl(): string | undefined {
    return read("NEXT_PUBLIC_SUPABASE_URL") ?? read("SUPABASE_URL");
  },
  get supabaseAnonKey(): string | undefined {
    return (
      read("NEXT_PUBLIC_SUPABASE_ANON_KEY") ??
      read("SUPABASE_ANON_KEY") ??
      read("SUPABASE_PUBLISHABLE_KEY") ??
      read("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
    );
  },
  /** Server-only. Do not import this in client components. */
  get serviceRoleKey(): string | undefined {
    return read("SUPABASE_SERVICE_ROLE_KEY") ?? read("SUPABASE_SECRET_KEY");
  },
  get siteUrl(): string {
    return read("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000";
  },
  get isSupabaseConfigured(): boolean {
    return Boolean(this.supabaseUrl && this.supabaseAnonKey);
  },
} as const;
