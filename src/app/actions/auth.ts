"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";
import { normalizeIndianMobile } from "@/lib/auth/permissions";

export type AuthActionState = { error?: string; message?: string };

const GENERIC = "Invalid email/mobile number or password. Please try again.";
const emailSchema = z.string().trim().email("Enter a valid email address.");
const passwordSchema = z.string().min(6, "Password must be at least 6 characters.");

function safeNext(raw: FormDataEntryValue | null): string {
  const v = String(raw ?? "").trim();
  return v.startsWith("/") && !v.startsWith("//") ? v : "/account";
}

/** After sign-in: sign out inactive/suspended accounts from ordering surfaces but keep login for staff/owner. */
async function postLoginRedirect(next: string) {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("is_active,is_owner").eq("id", user.id).maybeSingle();
      if (profile && profile.is_active === false) {
        await supabase.auth.signOut();
        redirect("/login?error=account_inactive");
      }
      if (profile?.is_owner) redirect(next.startsWith("/admin") ? next : "/admin");
    }
  }
  revalidatePath("/", "layout");
  redirect(next);
}

/* ─── METHOD 1: Email + Password ─────────────────────────────────────────── */
export async function signInAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = z.object({ email: emailSchema, password: passwordSchema }).safeParse({
    email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Sign-in is not configured in this environment." };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: GENERIC };
  await postLoginRedirect(safeNext(formData.get("next")));
  return {};
}

/* ─── METHOD 2: Mobile Number + Password (same Supabase identity) ──────────
   Secure server-side lookup: mobile -> linked profile email via service-role
   (server only, never returned to client), then Supabase Auth verifies the
   password. No SMS OTP, no client lookup, no enumeration in errors.        */
export async function mobileSignInAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const mobile = normalizeIndianMobile(String(formData.get("mobile") ?? ""));
  const pw = String(formData.get("password") ?? "");
  if (!mobile) return { error: "Enter a valid 10-digit Indian mobile number." };
  if (pw.length < 6) return { error: GENERIC };
  const admin = createSupabaseAdminClient();
  if (!admin) return { error: "Mobile sign-in is temporarily unavailable. Please sign in with email + password." };
  // profiles.phone and retailer_profiles.mobile both store the 10-digit form.
  let email: string | null = null;
  const { data: byProfile } = await admin.from("profiles").select("email").eq("phone", mobile).maybeSingle();
  if (byProfile?.email) email = byProfile.email as string;
  if (!email) {
    const { data: byRetailer } = await admin.from("retailer_profiles").select("mobile").eq("mobile", mobile).maybeSingle();
    if (byRetailer) {
      const { data: prof } = await admin.from("profiles").select("email").eq("phone", mobile).maybeSingle();
      email = (prof?.email as string) ?? null;
      if (!email) {
        // fallback via user_id -> profile email
        const { data: rp } = await admin.from("retailer_profiles").select("user_id").eq("mobile", mobile).maybeSingle();
        if (rp?.user_id) {
          const { data: p2 } = await admin.from("profiles").select("email").eq("id", rp.user_id).maybeSingle();
          email = (p2?.email as string) ?? null;
        }
      }
    }
  }
  if (!email) return { error: GENERIC };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Sign-in is not configured in this environment." };
  const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
  if (error) return { error: GENERIC };
  await postLoginRedirect(safeNext(formData.get("next")));
  return {};
}

/* ─── METHOD 3: Email OTP (Supabase signInWithOtp / verifyOtp) ───────────── */
export async function sendEmailOtpAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = emailSchema.safeParse(String(formData.get("email") ?? ""));
  if (!email.success) return { error: "Enter a valid email address." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Sign-in is not configured in this environment." };
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: { shouldCreateUser: false },
  });
  // Always generic success to avoid account enumeration; surface only rate-limit.
  if (error && /rate|too many|frequency/i.test(error.message)) {
    return { error: "Too many requests. Please wait a minute and try again." };
  }
  return { message: "If an account exists for that email, a one-time code has been sent. Check your inbox (and spam folder)." };
}

export async function verifyEmailOtpAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = emailSchema.safeParse(String(formData.get("email") ?? ""));
  const tokenRaw = String(formData.get("token") ?? "").replace(/\D/g, "");
  if (!email.success) return { error: "Enter a valid email address." };
  if (!/^[0-9]{6,8}$/.test(tokenRaw)) return { error: "Enter the 6–8 digit code from your email." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Sign-in is not configured in this environment." };
  const { error } = await supabase.auth.verifyOtp({ email: email.data, token: tokenRaw, type: "email" });
  if (error) return { error: "Invalid or expired code. Please request a new code and try again." };
  await postLoginRedirect(safeNext(formData.get("next")));
  return {};
}

/* ─── Registration (creates pending retailer via DB trigger) ─────────────── */
const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name."),
  businessName: z.string().trim().min(2, "Enter your business/shop name."),
  mobile: z.string().trim().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian mobile number."),
  email: emailSchema,
  password: passwordSchema,
  gstin: z.string().trim().regex(/^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i, "GSTIN format looks invalid. Leave blank if not applicable.").optional().default(""),
  businessType: z.string().trim().max(60).optional().default(""),
  addressLine1: z.string().trim().min(5, "Enter your shop address."),
  addressLine2: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2).optional().default("Gaya"),
  district: z.string().trim().min(2).optional().default("Gaya"),
  state: z.string().trim().min(2).optional().default("Bihar"),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, "Enter a valid 6-digit PIN code."),
});

export async function registerAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""), businessName: String(formData.get("businessName") ?? ""),
    mobile: String(formData.get("mobile") ?? ""), email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""), gstin: String(formData.get("gstin") ?? ""),
    businessType: String(formData.get("businessType") ?? ""), addressLine1: String(formData.get("addressLine1") ?? ""),
    addressLine2: String(formData.get("addressLine2") ?? ""), city: String(formData.get("city") ?? "Gaya"),
    district: String(formData.get("district") ?? "Gaya"), state: String(formData.get("state") ?? "Bihar"),
    pincode: String(formData.get("pincode") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Registration is not configured in this environment." };
  const d = parsed.data;
  const { error } = await supabase.auth.signUp({
    email: d.email, password: d.password,
    options: {
      emailRedirectTo: `${env.siteUrl}/auth/callback?next=/account/onboarding`,
      data: {
        full_name: d.fullName, business_name: d.businessName, mobile: d.mobile,
        gstin: (d.gstin ?? "").toUpperCase() || null, business_type: d.businessType || null,
        address_line1: d.addressLine1, address_line2: d.addressLine2 || null,
        city: d.city, district: d.district, state: d.state, pincode: d.pincode,
      },
    },
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) return { error: "An account with this email already exists. Please sign in." };
    return { error: error.message };
  }
  return { message: "Registration submitted. Please verify your email using the link/code sent to your inbox, then complete onboarding. Your retailer application will show as Pending until admin approval." };
}

/* ─── Password reset / update ─────────────────────────────────────────────── */
export async function resetPasswordAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = emailSchema.safeParse(String(formData.get("email") ?? ""));
  if (!email.success) return { error: "Enter a valid email address." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Password reset is not configured in this environment." };
  await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: `${env.siteUrl}/auth/callback?next=/reset-password` });
  return { message: "If an account exists for that email, a password reset link has been sent." };
}

export async function updatePasswordAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const pw = passwordSchema.safeParse(String(formData.get("password") ?? ""));
  if (!pw.success) return { error: pw.error.issues[0]?.message ?? "Invalid password." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Not configured." };
  const { error } = await supabase.auth.updateUser({ password: pw.data });
  if (error) return { error: "Your reset link may have expired. Please request a new one." };
  revalidatePath("/", "layout");
  redirect("/account");
}

/* ─── First-owner bootstrap (RPC enforces: only if no owner exists) ─────── */
export async function claimFirstOwnerAction(fd: FormData): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/settings?error=not_configured");
  // Token is owner-supplied here only (never stored/logged); the DB compares
  // its SHA-256 hash against the owner-configured bootstrap hash.
  const token = String(fd.get("bootstrap_token") ?? "").trim();
  if (token.length < 16) redirect("/admin/settings?error=invalid_token");
  const { error } = await supabase.rpc("claim_first_owner", { p_token: token });
  if (error) redirect(`/admin/settings?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
