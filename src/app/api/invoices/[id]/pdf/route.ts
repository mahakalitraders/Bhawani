import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

/**
 * Downloadable GST invoice PDF. Authorised callers only:
 * the invoice's retailer, finance staff, or the owner.
 * All data comes from the issued invoice + its billing snapshot
 * (company details are owner-configured — never invented here).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const { data: invoice } = await supabase.from("invoices").select("*").eq("id", id).maybeSingle();
  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  const inv = invoice as Record<string, unknown>;

  const retailer = await getRetailerForUser(profile.id) as { id: string } | null;
  const isOwnerRetailer = retailer && retailer.id === inv.retailer_id;
  const isFinance = profile.is_owner || (await hasPermission("finance:view"));
  if (!isOwnerRetailer && !isFinance) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data: items } = await supabase.from("invoice_items").select("*").eq("invoice_id", id);
  const snapshot = (inv.billing_snapshot ?? {}) as { company?: Record<string, unknown>; shipping?: Record<string, unknown> };
  const company = snapshot.company ?? {};
  const shipping = snapshot.shipping ?? {};
  const { data: rp } = await supabase.from("retailer_profiles").select("business_name,owner_name,mobile,gstin").eq("id", String(inv.retailer_id)).maybeSingle();
  const retailerInfo = (rp ?? {}) as Record<string, unknown>;

  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([595, 842]); // A4
  let y = 800;
  const line = (text: string, size = 11, useBold = false, dy = 16) => {
    page.drawText(text.slice(0, 110), { x: 50, y, size, font: useBold ? bold : font, color: rgb(0.1, 0.1, 0.1) });
    y -= dy;
  };
  const money = (v: unknown) => `Rs.${Number(v ?? 0).toFixed(2)}`;
  line(String(company.brand_name ?? "Maharani Mart"), 18, true, 22);
  line(String(company.legal_name ?? "Maa Kali Enterprises"), 12, true);
  if (company.address) line(String(company.address));
  if (company.gstin) line(`GSTIN: ${String(company.gstin)}`);
  if (company.contact_email) line(`Email: ${String(company.contact_email)}`);
  if (company.contact_phone) line(`Phone: ${String(company.contact_phone)}`);
  y -= 8;
  line(`GST INVOICE  ${String(inv.invoice_number)}`, 15, true, 20);
  line(`Financial year: ${String(inv.financial_year)}   Date: ${String(inv.invoice_date)}   Status: ${String(inv.status)}`);
  y -= 6;
  line("Billed to:", 11, true);
  line(`${String(retailerInfo.business_name ?? "")} (${String(retailerInfo.owner_name ?? "")})`);
  if (retailerInfo.gstin) line(`GSTIN: ${String(retailerInfo.gstin)}`);
  if (retailerInfo.mobile) line(`Mobile: ${String(retailerInfo.mobile)}`);
  line(`Ship to: ${String(shipping.line1 ?? "")}, ${String(shipping.city ?? "")}, ${String(shipping.district ?? "")}, ${String(shipping.state ?? "")} ${String(shipping.pincode ?? "")}`);
  y -= 10;
  line("Item                              Qty   Rate        GST%   Taxable      Tax       Total", 10, true);
  for (const it of (items ?? []) as Array<Record<string, unknown>>) {
    line(`${String(it.product_name ?? "").slice(0, 32).padEnd(34)} ${String(it.quantity).padStart(3)}  ${money(it.unit_price).padStart(9)}  ${String(it.gst_rate)}%  ${money(it.taxable_value).padStart(9)}  ${money(it.tax_amount).padStart(8)}  ${money(it.line_total).padStart(9)}`, 9.5, false, 13);
  }
  y -= 8;
  line(`Taxable value: ${money(inv.taxable_value)}`, 11, true);
  if (Number(inv.cgst ?? 0) > 0) line(`CGST: ${money(inv.cgst)}   SGST: ${money(inv.sgst)}`);
  if (Number(inv.igst ?? 0) > 0) line(`IGST: ${money(inv.igst)}`);
  line(`Grand total: ${money(inv.grand_total)}`, 13, true, 20);
  line("This is a computer-generated GST invoice from Maharani Mart (Maa Kali Enterprises).", 9);
  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=${String(inv.invoice_number).replace(/[^A-Za-z0-9]/g, "-")}.pdf`,
    },
  });
}
