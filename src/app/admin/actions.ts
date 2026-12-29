"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { audit, getPermissionKeys, notifyUser, slugify } from "@/lib/auth/permissions";
import { getCurrentProfile } from "@/lib/auth/session";
import { normalizeBrandName, slugCandidates, validateBrandName, validateLogo, LOGO_EXT } from "@/lib/brand-validation";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => { const v = s(fd, k); return v ? v : null; };
const num = (fd: FormData, k: string, d = 0) => { const v = parseFloat(s(fd, k)); return Number.isFinite(v) ? v : d; };
const int = (fd: FormData, k: string, d = 0) => { const v = parseInt(s(fd, k), 10); return Number.isFinite(v) ? v : d; };
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";

async function guard(key: string) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/admin");
  if (!profile.is_active) redirect("/account?error=account_inactive");
  const keys = await getPermissionKeys();
  if (!keys.has("*") && !keys.has(key)) redirect(`/admin?error=forbidden&module=${encodeURIComponent(key)}`);
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin?error=not_configured");
  return { profile, supabase };
}
function done(path: string) { revalidatePath(path); revalidatePath("/admin", "layout"); redirect(path); }
async function log(action: string, entity: string, id?: string | null, meta: Record<string, unknown> = {}) {
  try { await audit(action, entity, id, meta); } catch { /* audit must not block business op */ }
}

/* Categories / Brands */
export async function saveCategoryAction(fd: FormData) {
  const { supabase } = await guard("products:edit");
  const id = opt(fd, "id"); const name = s(fd, "name");
  const row = { name, slug: opt(fd, "slug") ?? slugify(name), description: opt(fd, "description"), image_url: opt(fd, "image_url"), parent_id: opt(fd, "parent_id"), sort_order: int(fd, "sort_order"), is_active: bool(fd, "is_active") || !id ? fd.get("is_active") !== "off" : bool(fd, "is_active"), show_on_home: bool(fd, "show_on_home") };
  if (id) await supabase.from("categories").update(row).eq("id", id); else await supabase.from("categories").insert(row);
  await log(id ? "category.update" : "category.create", "categories", id, { name }); done("/admin/categories");
}
export async function deleteCategoryAction(fd: FormData) {
  const { supabase } = await guard("products:edit"); const id = s(fd, "id");
  await supabase.from("categories").update({ is_active: false }).eq("id", id); await log("category.deactivate", "categories", id); done("/admin/categories");
}
export async function saveBrandAction(fd: FormData) {
  const { supabase } = await guard("products:edit");
  const id = opt(fd, "id"); const name = s(fd, "name");
  const row = { name, slug: opt(fd, "slug") ?? slugify(name), description: opt(fd, "description"), logo_url: opt(fd, "logo_url"), is_active: fd.get("is_active") !== "off" ? true : bool(fd, "is_active") };
  if (id) await supabase.from("brands").update(row).eq("id", id); else await supabase.from("brands").insert(row);
  await log(id ? "brand.update" : "brand.create", "brands", id, { name }); done("/admin/brands");
}
export async function deleteBrandAction(fd: FormData) {
  const { supabase } = await guard("products:edit"); await supabase.from("brands").update({ is_active: false }).eq("id", s(fd, "id")); done("/admin/brands");
}

/* Products & pricing */
export async function saveProductAction(fd: FormData) {
  const { supabase } = await guard("products:edit");
  const id = opt(fd, "id"); const name = s(fd, "name");
  const row = {
    name, slug: opt(fd, "slug") ?? slugify(name), sku: s(fd, "sku") || `SKU-${Date.now().toString().slice(-8)}`,
    description: opt(fd, "description"), category_id: opt(fd, "category_id"), brand_id: opt(fd, "brand_id"),
    unit: s(fd, "unit") || "pcs", pack_size: opt(fd, "pack_size"), case_size: int(fd, "case_size") || null,
    hsn_code: opt(fd, "hsn_code"), gst_rate: num(fd, "gst_rate"), mrp: num(fd, "mrp") || null,
    wholesale_price: num(fd, "wholesale_price"), moq: Math.max(1, int(fd, "moq", 1)),
    max_order_qty: int(fd, "max_order_qty") || null, status: s(fd, "status") || "draft", is_featured: bool(fd, "is_featured"),
  };
  let pid = id;
  if (id) await supabase.from("products").update(row).eq("id", id);
  else { const { data } = await supabase.from("products").insert(row).select("id").single(); pid = (data as { id: string } | null)?.id ?? null; }
  const imageUrl = opt(fd, "image_url");
  if (pid && imageUrl) await supabase.from("product_images").insert({ product_id: pid, url: imageUrl, is_primary: true, alt_text: name });
  await log(id ? "product.update" : "product.create", "products", pid, { name, sku: row.sku }); done("/admin/products");
}
export async function saveProductPriceAction(fd: FormData) {
  const { supabase } = await guard("products:edit");
  const row = { product_id: s(fd, "product_id"), min_qty: int(fd, "min_qty", 1), max_qty: int(fd, "max_qty") || null, unit_price: num(fd, "unit_price") };
  const id = opt(fd, "id");
  if (id) await supabase.from("product_prices").update(row).eq("id", id); else await supabase.from("product_prices").insert(row);
  await log("product_price.save", "product_prices", id, row); done("/admin/products");
}
export async function saveRetailerPriceAction(fd: FormData) {
  const { supabase } = await guard("products:edit");
  const row = { retailer_id: s(fd, "retailer_id"), product_id: s(fd, "product_id"), unit_price: num(fd, "unit_price") };
  await supabase.from("retailer_prices").upsert(row, { onConflict: "retailer_id,product_id" });
  await log("retailer_price.save", "retailer_prices", null, row); done("/admin/products");
}
export async function uploadProductImageAction(fd: FormData) {
  const { supabase, profile } = await guard("products:edit");
  const file = fd.get("file") as File | null; const productId = s(fd, "product_id");
  if (!file || file.size === 0) redirect("/admin/products?error=no_file");
  const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
  if (!ALLOWED.includes(file.type) || file.size > 5 * 1024 * 1024) redirect("/admin/products?error=invalid_file");
  const path = `${productId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type, upsert: false });
  if (error) redirect("/admin/products?error=upload_failed");
  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  await supabase.from("product_images").insert({ product_id: productId, url: data.publicUrl, is_primary: true });
  await log("product_image.upload", "products", productId, { by: profile.id }); done("/admin/products");
}

/* Warehouses & inventory */
export async function saveWarehouseAction(fd: FormData) {
  const { supabase } = await guard("inventory:view");
  const id = opt(fd, "id"); const name = s(fd, "name");
  const row = { name, code: s(fd, "code") || slugify(name).toUpperCase(), address: opt(fd, "address"), district: opt(fd, "district"), state: opt(fd, "state"), pincode: opt(fd, "pincode"), is_active: fd.get("is_active") !== "off" };
  if (id) await supabase.from("warehouses").update(row).eq("id", id); else await supabase.from("warehouses").insert(row);
  await log(id ? "warehouse.update" : "warehouse.create", "warehouses", id, { name }); done("/admin/warehouses");
}
export async function adjustInventoryAction(fd: FormData) {
  const { supabase, profile } = await guard("inventory:adjust");
  const warehouseId = s(fd, "warehouse_id"), productId = s(fd, "product_id"), delta = int(fd, "delta");
  const mode = s(fd, "mode") || "adjust"; // adjust | set
  const threshold = int(fd, "low_stock_threshold");
  const { data: existing } = await supabase.from("inventory").select("*").eq("warehouse_id", warehouseId).eq("product_id", productId).maybeSingle();
  const cur = (existing as { quantity_available?: number } | null)?.quantity_available ?? 0;
  const nextQty = mode === "set" ? Math.max(0, int(fd, "quantity")) : cur + delta;
  if (nextQty < 0) redirect("/admin/inventory?error=negative_stock");
  if (existing) await supabase.from("inventory").update({ quantity_available: nextQty, low_stock_threshold: threshold }).eq("id", (existing as { id: string }).id);
  else await supabase.from("inventory").insert({ warehouse_id: warehouseId, product_id: productId, quantity_available: nextQty, low_stock_threshold: threshold });
  await supabase.from("stock_movements").insert({ warehouse_id: warehouseId, product_id: productId, movement_type: "adjustment", quantity: nextQty - cur, reference_type: "manual_adjustment", reason: s(fd, "reason") || "Manual adjustment", created_by: profile.id });
  const batch = s(fd, "batch_number");
  if (batch) {
    const { data: inv } = await supabase.from("inventory").select("id").eq("warehouse_id", warehouseId).eq("product_id", productId).single();
    if (inv) await supabase.from("inventory_batches").insert({ inventory_id: (inv as { id: string }).id, batch_number: batch, expires_on: opt(fd, "expires_on"), manufactured_on: opt(fd, "manufactured_on"), quantity: Math.max(0, int(fd, "batch_quantity", nextQty)) });
  }
  await log("inventory.adjust", "inventory", productId, { warehouseId, from: cur, to: nextQty }); done("/admin/inventory");
}

/* Retailers */
export async function retailerStatusAction(fd: FormData) {
  const { supabase, profile } = await guard("retailers:approve");
  const id = s(fd, "retailer_id"), status = s(fd, "status"), reason = opt(fd, "reason");
  const patch: Record<string, unknown> = { status, rejection_reason: status === "rejected" ? reason : null };
  if (status === "approved") { patch.approved_by = profile.id; patch.approved_at = new Date().toISOString(); }
  if (status === "pending") { patch.approved_by = null; patch.approved_at = null; }
  await supabase.from("retailer_profiles").update(patch).eq("id", id);
  const { data: rp } = await supabase.from("retailer_profiles").select("user_id,business_name").eq("id", id).maybeSingle();
  if (rp) await notifyUser((rp as { user_id: string }).user_id, `Retailer application ${status}`, `Your Maharani Mart retailer account is now: ${status}. ${reason ?? ""}`, "retailer");
  await log(`retailer.${status}`, "retailer_profiles", id, { status }); done("/admin/retailers");
}
export async function kycReviewAction(fd: FormData) {
  const { supabase, profile } = await guard("kyc:view");
  const id = s(fd, "kyc_id"), status = s(fd, "status");
  await supabase.from("retailer_kyc").update({ status, reviewed_by: profile.id, reviewed_at: new Date().toISOString(), notes: opt(fd, "notes") }).eq("id", id);
  await log(`kyc.${status}`, "retailer_kyc", id); done("/admin/retailers");
}

/* Staff / departments / roles */
export async function saveDepartmentAction(fd: FormData) {
  const { supabase } = await guard("staff:manage");
  const id = opt(fd, "id"); const row = { name: s(fd, "name"), description: opt(fd, "description"), is_active: fd.get("is_active") !== "off" };
  if (id) await supabase.from("departments").update(row).eq("id", id); else await supabase.from("departments").insert(row);
  await log(id ? "department.update" : "department.create", "departments", id, row); done("/admin/staff");
}
export async function saveStaffAction(fd: FormData) {
  const { supabase } = await guard("staff:manage");
  const userId = s(fd, "user_id");
  const row = { user_id: userId, department_id: opt(fd, "department_id"), employee_code: opt(fd, "employee_code"), designation: opt(fd, "designation"), is_active: fd.get("is_active") !== "off" };
  await supabase.from("staff_profiles").upsert(row, { onConflict: "user_id" });
  await log("staff.save", "staff_profiles", userId, row); done("/admin/staff");
}
export async function assignRoleAction(fd: FormData) {
  const { supabase, profile } = await guard("staff:manage");
  const userId = s(fd, "user_id"); if (userId === profile.id && s(fd, "action_kind") === "revoke") redirect("/admin/roles?error=cannot_modify_self");
  if (s(fd, "action_kind") === "revoke") await supabase.from("user_roles").delete().eq("user_id", userId).eq("role_id", s(fd, "role_id"));
  else await supabase.from("user_roles").upsert({ user_id: userId, role_id: s(fd, "role_id"), assigned_by: profile.id }, { onConflict: "user_id,role_id" });
  await log("user_role.change", "user_roles", userId, { role: s(fd, "role_id"), kind: s(fd, "action_kind") }); done("/admin/roles");
}
export async function saveRoleAction(fd: FormData) {
  const { supabase } = await guard("staff:manage");
  const keys = new Set<string>();
  const id = opt(fd, "id"); const name = s(fd, "name");
  const row = { name, description: opt(fd, "description") };
  let roleId = id;
  if (id) await supabase.from("roles").update(row).eq("id", id);
  else { const { data } = await supabase.from("roles").insert(row).select("id").single(); roleId = (data as { id: string } | null)?.id ?? null; }
  if (roleId) {
    await supabase.from("role_permissions").delete().eq("role_id", roleId);
    for (const v of fd.getAll("permission_ids")) keys.add(String(v));
    if (keys.size) {
      const { data: perms } = await supabase.from("permissions").select("id").in("id", [...keys]);
      const rows = ((perms ?? []) as Array<{ id: string }>).map((p) => ({ role_id: roleId, permission_id: p.id }));
      if (rows.length) await supabase.from("role_permissions").insert(rows);
    }
  }
  await log(id ? "role.update" : "role.create", "roles", roleId, { name }); done("/admin/roles");
}

/* Orders / invoices / returns */
export async function orderStatusAction(fd: FormData) {
  const { supabase, profile } = await guard("orders:update");
  const orderId = s(fd, "order_id"), to = s(fd, "to_status"), notes = opt(fd, "notes");
  const { data: ord } = await supabase.from("orders").select("status,retailer_id").eq("id", orderId).maybeSingle();
  if (!ord) redirect("/admin/orders?error=not_found");
  const from = (ord as { status: string }).status;
  await supabase.from("orders").update({ status: to }).eq("id", orderId);
  await supabase.from("order_status_history").insert({ order_id: orderId, from_status: from, to_status: to, changed_by: profile.id, notes });
  if (to === "cancelled" && from !== "cancelled" && from !== "delivered") {
    // release reservations
    const { data: items } = await supabase.from("order_items").select("product_id,quantity").eq("order_id", orderId);
    for (const it of (items ?? []) as Array<{ product_id: string; quantity: number }>) {
      const { data: invs } = await supabase.from("inventory").select("id,warehouse_id,quantity_available,quantity_reserved").eq("product_id", it.product_id).order("quantity_reserved", { ascending: false }).limit(1);
      const inv = (invs as Array<{ id: string; warehouse_id: string; quantity_available: number; quantity_reserved: number }> | null)?.[0];
      if (inv && inv.quantity_reserved > 0) {
        const rel = Math.min(it.quantity, inv.quantity_reserved);
        await supabase.from("inventory").update({ quantity_reserved: inv.quantity_reserved - rel, quantity_available: inv.quantity_available + rel }).eq("id", inv.id);
        await supabase.from("stock_movements").insert({ warehouse_id: inv.warehouse_id, product_id: it.product_id, movement_type: "release", quantity: rel, reference_type: "order_cancel", reference_id: orderId, created_by: profile.id });
      }
    }
  }
  const { data: rp } = await supabase.from("retailer_profiles").select("user_id").eq("id", (ord as { retailer_id: string }).retailer_id).maybeSingle();
  if (rp) await notifyUser((rp as { user_id: string }).user_id, "Order update", `Your order status is now ${to}.`, "order");
  await log("order.status", "orders", orderId, { from, to }); done("/admin/orders");
}
export async function generateInvoiceAction(fd: FormData) {
  const { supabase } = await guard("finance:manage");
  const orderId = s(fd, "order_id");
  const { error } = await supabase.rpc("generate_invoice", { p_order_id: orderId });
  if (error) redirect(`/admin/invoices?error=${encodeURIComponent(error.message)}`);
  await log("invoice.generate", "invoices", null, { orderId }); done("/admin/invoices");
}
export async function returnStatusAction(fd: FormData) {
  const { supabase, profile } = await guard("orders:update");
  const id = s(fd, "return_id"), status = s(fd, "status");
  await supabase.from("returns").update({ status, admin_notes: opt(fd, "notes"), reviewed_by: profile.id }).eq("id", id);
  if (status === "completed") {
    const { data: items } = await supabase.from("return_items").select("quantity,order_item_id,order_items(product_id)").eq("return_id", id);
    type RI = { quantity: number; order_items?: { product_id: string } | Array<{ product_id: string }> };
    for (const it of (items ?? []) as unknown as RI[]) {
      const pid = Array.isArray(it.order_items) ? it.order_items[0]?.product_id : it.order_items?.product_id;
      if (!pid) continue;
      const { data: invs } = await supabase.from("inventory").select("id,warehouse_id").eq("product_id", pid).limit(1);
      const inv = (invs as Array<{ id: string; warehouse_id: string }> | null)?.[0];
      if (inv) {
        await supabase.from("inventory").update({ quantity_available: (await supabase.from("inventory").select("quantity_available").eq("id", inv.id).single()).data?.quantity_available + it.quantity }).eq("id", inv.id);
        await supabase.from("stock_movements").insert({ warehouse_id: inv.warehouse_id, product_id: pid, movement_type: "return", quantity: it.quantity, reference_type: "return", reference_id: id, created_by: profile.id });
      }
    }
  }
  await log(`return.${status}`, "returns", id); done("/admin/returns");
}

/* Finance */
export async function saveCreditAction(fd: FormData) {
  const { supabase } = await guard("finance:manage");
  const row = { retailer_id: s(fd, "retailer_id"), credit_limit: num(fd, "credit_limit"), due_days: int(fd, "due_days"), is_enabled: bool(fd, "is_enabled") };
  await supabase.from("credit_accounts").upsert(row, { onConflict: "retailer_id" });
  await log("credit.save", "credit_accounts", row.retailer_id, row); done("/admin/finance");
}
export async function addLedgerAction(fd: FormData) {
  const { supabase, profile } = await guard("finance:manage");
  const retailerId = s(fd, "retailer_id"), entryType = s(fd, "entry_type"), amount = num(fd, "amount");
  await supabase.from("ledger_entries").insert({ retailer_id: retailerId, entry_type: entryType, amount, reference_type: opt(fd, "reference_type"), description: opt(fd, "description"), created_by: profile.id });
  // keep credit_used consistent for payment/return credits (never below 0)
  if (entryType === "payment_credit" || entryType === "return_credit") {
    const { data: ca } = await supabase.from("credit_accounts").select("credit_used").eq("retailer_id", retailerId).maybeSingle();
    if (ca) await supabase.from("credit_accounts").update({ credit_used: Math.max(0, num(fd, "x") + ((ca as { credit_used: number }).credit_used) - amount) }).eq("retailer_id", retailerId);
  }
  if (entryType === "invoice_debit") {
    const { data: ca } = await supabase.from("credit_accounts").select("credit_used").eq("retailer_id", retailerId).maybeSingle();
    if (ca) await supabase.from("credit_accounts").update({ credit_used: (ca as { credit_used: number }).credit_used + amount }).eq("retailer_id", retailerId);
  }
  await log("ledger.add", "ledger_entries", retailerId, { entryType, amount }); done("/admin/ledger");
}
export async function recordCollectionAction(fd: FormData) {
  const { supabase, profile } = await guard("finance:manage");
  await supabase.from("collections").insert({
    retailer_id: s(fd, "retailer_id"), order_id: opt(fd, "order_id"), amount: num(fd, "amount"),
    collection_type: s(fd, "collection_type") || "COD", method: s(fd, "method") || "Cash",
    reference_number: opt(fd, "reference_number"), collected_by: profile.id, notes: opt(fd, "notes"), status: "pending",
  });
  await log("collection.record", "collections", null, { amount: num(fd, "amount") }); done("/admin/ledger");
}
export async function reviewCollectionAction(fd: FormData) {
  const { supabase } = await guard("finance:manage");
  const id = s(fd, "collection_id"), status = s(fd, "status"); // approved | rejected
  await supabase.from("collections").update({ status }).eq("id", id);
  if (status === "approved") {
    const { data: col } = await supabase.from("collections").select("retailer_id,amount,collection_type").eq("id", id).maybeSingle();
    if (col) {
      const c = col as { retailer_id: string; amount: number; collection_type: string };
      if (c.collection_type === "CREDIT") {
        const { data: ca } = await supabase.from("credit_accounts").select("credit_used").eq("retailer_id", c.retailer_id).maybeSingle();
        if (ca) await supabase.from("credit_accounts").update({ credit_used: Math.max(0, (ca as { credit_used: number }).credit_used - c.amount) }).eq("retailer_id", c.retailer_id);
        await supabase.from("ledger_entries").insert({ retailer_id: c.retailer_id, entry_type: "payment_credit", amount: c.amount, reference_id: id, description: "Collection approved" });
      }
    }
  }
  await log(`collection.${status}`, "collections", id); done("/admin/ledger");
}

/* Content / notifications / requests / settings */
export async function saveBannerAction(fd: FormData) {
  const { supabase } = await guard("content:manage");
  const id = opt(fd, "id");
  const row = { title: s(fd, "title"), subtitle: opt(fd, "subtitle"), image_url: opt(fd, "image_url"), link_url: opt(fd, "link_url"), cta_label: opt(fd, "cta_label"), sort_order: int(fd, "sort_order"), autoplay_ms: Math.min(15000, Math.max(2000, int(fd, "autoplay_ms", 5000))), is_active: fd.get("is_active") !== "off", starts_at: opt(fd, "starts_at"), ends_at: opt(fd, "ends_at") };
  if (id) await supabase.from("banners").update(row).eq("id", id); else await supabase.from("banners").insert(row);
  await log(id ? "banner.update" : "banner.create", "banners", id, { title: row.title }); done("/admin/banners");
}
export async function deleteBannerAction(fd: FormData) {
  const { supabase } = await guard("content:manage"); await supabase.from("banners").update({ is_active: false }).eq("id", s(fd, "id")); done("/admin/banners");
}
export async function savePromotionAction(fd: FormData) {
  const { supabase } = await guard("content:manage");
  const id = opt(fd, "id");
  const row = { title: s(fd, "title"), promotion_type: s(fd, "promotion_type") || "announcement", detail: opt(fd, "detail"), link_url: opt(fd, "link_url"), discount_percent: num(fd, "discount_percent") || null, priority: int(fd, "priority"), is_active: fd.get("is_active") !== "off", starts_at: opt(fd, "starts_at"), ends_at: opt(fd, "ends_at") };
  if (id) await supabase.from("promotions").update(row).eq("id", id); else await supabase.from("promotions").insert(row);
  await log(id ? "promotion.update" : "promotion.create", "promotions", id, { title: row.title }); done("/admin/promotions");
}
export async function deletePromotionAction(fd: FormData) {
  const { supabase } = await guard("content:manage"); await supabase.from("promotions").update({ is_active: false }).eq("id", s(fd, "id")); done("/admin/promotions");
}
export async function sendNotificationAction(fd: FormData) {
  const { profile } = await guard("orders:update");
  const userId = s(fd, "user_id");
  if (userId) { await notifyUser(userId, s(fd, "title") || "Maharani Mart", s(fd, "body"), s(fd, "type") || "info"); }
  await log("notification.send", "notifications", userId || null, { by: profile.id }); done("/admin/notifications");
}
export async function productRequestStatusAction(fd: FormData) {
  const { supabase } = await guard("products:view");
  await supabase.from("product_requests").update({ status: s(fd, "status"), admin_notes: opt(fd, "notes") }).eq("id", s(fd, "id"));
  await log("product_request.update", "product_requests", s(fd, "id"), { status: s(fd, "status") }); done("/admin/requests");
}
export async function saveSettingsAction(fd: FormData) {
  const { supabase, profile } = await guard("settings:manage");
  const company = { legal_name: s(fd, "legal_name"), brand_name: s(fd, "brand_name"), address: s(fd, "address"), gstin: s(fd, "gstin"), contact_email: s(fd, "contact_email"), contact_phone: s(fd, "contact_phone"), support_hours: s(fd, "support_hours") };
  const rules = { min_order_value: num(fd, "min_order_value"), delivery_charge: num(fd, "delivery_charge"), free_delivery_above: num(fd, "free_delivery_above"), cod_enabled: true, credit_enabled: true, default_due_days: int(fd, "default_due_days", 0), notes: s(fd, "notes") };
  await supabase.from("business_settings").upsert([{ key: "company", value: company, updated_by: profile.id }, { key: "rules", value: rules, updated_by: profile.id }], { onConflict: "key" });
  await log("settings.update", "business_settings", null, { keys: ["company", "rules"] }); done("/admin/settings");
}

/* Brand create: exactly two inputs (name + logo). ID, slug and metadata are generated here. */
export type BrandFormState = { error?: string; ok?: boolean };

export async function createBrandAction(_prev: BrandFormState, fd: FormData): Promise<BrandFormState> {
  const { supabase } = await guard("products:edit");
  const name = normalizeBrandName(s(fd, "name"));
  const nameErr = validateBrandName(name);
  if (nameErr) return { error: nameErr };

  const file = fd.get("logo");
  const logoFile = file instanceof File ? file : null;
  const logoErr = validateLogo(logoFile);
  if (logoErr || !logoFile) return { error: logoErr ?? "Upload a brand logo or photo." };

  // Unique slug: base slug, then base-2, base-3 ... (checked against existing rows).
  const base = slugify(name) || "brand";
  let slug = base;
  for (const candidate of slugCandidates(base, 50)) {
    const { data: hit } = await supabase.from("brands").select("id").eq("slug", candidate).maybeSingle();
    if (!hit) { slug = candidate; break; }
  }
  const { data: dupName } = await supabase.from("brands").select("id").ilike("name", name).maybeSingle();
  if (dupName) return { error: "A brand with this name already exists." };

  const path = `brands/${slug}-${crypto.randomUUID().slice(0, 8)}.${LOGO_EXT[logoFile.type as keyof typeof LOGO_EXT]}`;
  const { error: upErr } = await supabase.storage.from("product-images").upload(path, logoFile, { contentType: logoFile.type, upsert: false });
  if (upErr) return { error: "Logo upload failed. Check the file and try again." };
  const logo_url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;

  const { data: created, error: insErr } = await supabase
    .from("brands")
    .insert({ name, slug, logo_url, is_active: true })
    .select("id")
    .single();
  if (insErr || !created) {
    await supabase.storage.from("product-images").remove([path]);
    return { error: "Could not save the brand. Please try again." };
  }
  await log("brand.create", "brands", (created as { id: string }).id, { name, slug });
  revalidatePath("/admin/brands");
  revalidatePath("/brands");
  return { ok: true };
}
