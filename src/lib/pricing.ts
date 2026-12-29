/**
 * Pure wholesale/GST pricing helpers (mirrors the place_order /
 * generate_invoice SQL semantics). Used by unit tests and any
 * client-side estimates — the server RPC remains authoritative.
 */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** GST amount on an ex-GST base, rounded to paise. */
export function gstAmount(base: number, gstRatePercent: number): number {
  return round2((base * gstRatePercent) / 100);
}

export interface Slab { minQty: number; maxQty: number | null; unitPrice: number }

/** Effective unit price: retailer override > highest applicable slab > base. */
export function effectiveUnitPrice(opts: {
  base: number; quantity: number; slabs?: Slab[]; retailerPrice?: number | null;
}): number {
  if (opts.retailerPrice != null) return opts.retailerPrice;
  const applicable = (opts.slabs ?? [])
    .filter((s) => s.minQty <= opts.quantity && (s.maxQty == null || s.maxQty >= opts.quantity))
    .sort((a, b) => b.minQty - a.minQty);
  return applicable[0]?.unitPrice ?? opts.base;
}

/** Split tax into CGST/SGST for intra-state (Bihar) or IGST for inter-state. */
export function splitTax(taxTotal: number, intraState: boolean): { cgst: number; sgst: number; igst: number } {
  const tax = round2(taxTotal);
  if (!intraState) return { cgst: 0, sgst: 0, igst: tax };
  const cgst = round2(tax / 2);
  return { cgst, sgst: round2(tax - cgst), igst: 0 };
}

/** Indian financial year (Apr–Mar) label, e.g. 2026-27 for Dec 2026. */
export function financialYearLabel(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = date.getMonth() + 1; // 1-12
  if (m >= 4) return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
  return `${y - 1}-${String(y % 100).padStart(2, "0")}`;
}

export function normalizeMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[6-9][0-9]{9}$/.test(ten) ? ten : null;
}
