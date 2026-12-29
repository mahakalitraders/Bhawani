"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";

export type OrderActionState = { error?: string };

/**
 * Place COD (or Credit) order. Prices, MOQ and stock are verified inside the
 * place_order RPC (SECURITY DEFINER, transaction-safe). Client sends only
 * product_id + quantity — never prices/totals.
 */
export async function placeOrderAction(_prev: OrderActionState, fd: FormData): Promise<OrderActionState> {
  const rawItems = String(fd.get("items") ?? "[]");
  let items: Array<{ product_id: string; quantity: number }> = [];
  try { items = JSON.parse(rawItems); } catch { return { error: "Invalid cart data. Please refresh and try again." }; }
  if (!items.length) return { error: "Your cart is empty." };

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/cart");
  const retailer = await getRetailerForUser(profile.id) as { id: string; status: string } | null;
  if (!retailer) return { error: "Retailer account not found. Please complete onboarding first." };
  if (retailer.status !== "approved") return { error: `Wholesale ordering requires admin approval. Your account status is: ${retailer.status}.` };

  const paymentMode = String(fd.get("payment_mode") ?? "COD") === "CREDIT" ? "CREDIT" : "COD";
  const idempotency = String(fd.get("idempotency_key") ?? "").trim() || crypto.randomUUID();
  const shipping = {
    line1: String(fd.get("line1") ?? ""), city: String(fd.get("city") ?? ""), district: String(fd.get("district") ?? "Gaya"),
    state: String(fd.get("state") ?? "Bihar"), pincode: String(fd.get("pincode") ?? ""), notes: String(fd.get("notes") ?? ""),
  };
  if (!shipping.line1 || !/^[0-9]{6}$/.test(shipping.pincode)) return { error: "Enter a delivery address with a valid 6-digit PIN code." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Ordering is not configured in this environment." };
  const { data, error } = await supabase.rpc("place_order", {
    p_items: items, p_idempotency_key: idempotency, p_notes: shipping.notes || null,
    p_payment_mode: paymentMode, p_shipping: shipping,
  });
  if (error) return { error: error.message.replace(/^.*?: /, "") || "Could not place order. Please try again." };
  revalidatePath("/orders"); revalidatePath("/cart");
  redirect(`/orders?placed=${encodeURIComponent(String(data))}`);
}

export async function requestReturnAction(fd: FormData): Promise<void> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/orders");
  const orderId = String(fd.get("order_id") ?? "");
  const reason = String(fd.get("reason") ?? "").trim();
  if (!orderId || reason.length < 3) redirect("/orders?error=return_reason_required");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/orders");
  const retailer = await getRetailerForUser(profile.id) as { id: string } | null;
  if (!retailer) redirect("/orders");
  const { error } = await supabase.from("returns").insert({ order_id: orderId, retailer_id: retailer.id, reason });
  if (error) redirect(`/orders?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/orders");
  redirect("/orders?returned=1");
}

export async function saveProductRequestAction(fd: FormData): Promise<void> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/requests");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/requests");
  const retailer = await getRetailerForUser(profile.id) as { id: string } | null;
  if (!retailer) redirect("/requests?error=no_retailer");
  await supabase.from("product_requests").insert({
    retailer_id: retailer.id, product_name: String(fd.get("product_name") ?? "").trim(),
    brand_name: String(fd.get("brand_name") ?? "").trim() || null,
    requested_qty: parseInt(String(fd.get("requested_qty") ?? ""), 10) || null,
    description: String(fd.get("description") ?? "").trim() || null,
  });
  revalidatePath("/requests");
  redirect("/requests?saved=1");
}

export async function markNotificationReadAction(fd: FormData): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  await supabase.from("notifications").update({ is_read: true }).eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/notifications");
}

const KYC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export async function uploadKycAction(fd: FormData): Promise<void> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/account/onboarding");
  const file = fd.get("file") as File | null;
  const docType = String(fd.get("document_type") ?? "Shop KYC document").trim().slice(0, 80) || "Shop KYC document";
  if (!file || file.size === 0) redirect("/account/onboarding?error=no_file");
  if (!KYC_TYPES.includes(file.type) || file.size > 10 * 1024 * 1024) redirect("/account/onboarding?error=invalid_file");
  const retailer = await getRetailerForUser(profile.id) as { id: string } | null;
  if (!retailer) redirect("/account/onboarding?error=no_retailer");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/account/onboarding?error=not_configured");
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${profile.id}/${Date.now()}-${safe}`;
  const { error: upErr } = await supabase.storage.from("kyc-documents").upload(path, file, { contentType: file.type, upsert: false });
  if (upErr) redirect("/account/onboarding?error=upload_failed");
  const { error } = await supabase.from("retailer_kyc").insert({ retailer_id: retailer.id, document_type: docType, storage_path: path, status: "pending" });
  if (error) redirect(`/account/onboarding?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/account/onboarding");
  redirect("/account/onboarding?saved=1");
}
