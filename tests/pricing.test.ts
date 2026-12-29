import { test } from "node:test";
import assert from "node:assert/strict";
import { gstAmount, effectiveUnitPrice, splitTax, financialYearLabel, normalizeMobile, round2 } from "../src/lib/pricing.ts";

test("GST amount rounds to paise", () => {
  assert.equal(gstAmount(100, 18), 18);
  assert.equal(gstAmount(999, 5), 49.95);
  assert.equal(gstAmount(0, 28), 0);
});
test("slab pricing picks highest applicable slab", () => {
  const slabs = [{ minQty: 1, maxQty: 9, unitPrice: 100 }, { minQty: 10, maxQty: null, unitPrice: 90 }];
  assert.equal(effectiveUnitPrice({ base: 110, quantity: 5, slabs }), 100);
  assert.equal(effectiveUnitPrice({ base: 110, quantity: 25, slabs }), 90);
  assert.equal(effectiveUnitPrice({ base: 110, quantity: 25, slabs, retailerPrice: 85 }), 85);
  assert.equal(effectiveUnitPrice({ base: 110, quantity: 25 }), 110);
});
test("tax split: Bihar CGST/SGST vs IGST", () => {
  assert.deepEqual(splitTax(101, true), { cgst: 50.5, sgst: 50.5, igst: 0 });
  const odd = splitTax(10.01, true);
  assert.equal(round2(odd.cgst + odd.sgst), 10.01);
  assert.deepEqual(splitTax(50, false), { cgst: 0, sgst: 0, igst: 50 });
});
test("financial year Apr-Mar", () => {
  assert.equal(financialYearLabel(new Date(2026, 11, 28)), "2026-27"); // Dec 2026
  assert.equal(financialYearLabel(new Date(2027, 1, 15)), "2026-27"); // Feb 2027
  assert.equal(financialYearLabel(new Date(2027, 3, 1)), "2027-28"); // Apr 2027
});
test("Indian mobile normalisation", () => {
  assert.equal(normalizeMobile("+91 98765 43210"), "9876543210");
  assert.equal(normalizeMobile("09876543210"), "9876543210");
  assert.equal(normalizeMobile("12345"), null);
  assert.equal(normalizeMobile("5876543210"), null);
});
