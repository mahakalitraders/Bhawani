import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyCatalogueQuery,
  buildCatalogueHref,
  clampQuantity,
  distinctBrands,
  parseCatalogueParams,
  quantityBounds,
  PAGE_SIZE,
  type Listable,
} from "../src/lib/catalogue-query.ts";

const items: Listable[] = [
  { id: "1", name: "Soap", brandName: "Lux", price: 30, stock: 5 },
  { id: "2", name: "Cream", brandName: "Pond's", price: 90, stock: 0 },
  { id: "3", name: "Shampoo", brandName: "Dove", price: 150, stock: 12 },
  { id: "4", name: "Balm", brandName: "Pond's", price: 45, stock: 3 },
  { id: "5", name: "Brush", brandName: null, price: 10, stock: 1 },
];

test("parseCatalogueParams sanitises unknown values to defaults", () => {
  const f = parseCatalogueParams({ sort: "hack", avail: "x", page: "-4", q: "  tea  " });
  assert.equal(f.sort, "featured");
  assert.equal(f.availability, "all");
  assert.equal(f.page, 1);
  assert.equal(f.q, "tea");
});

test("parseCatalogueParams accepts valid sort, availability and page; takes first of arrays", () => {
  const f = parseCatalogueParams({ sort: "price-asc", avail: "in-stock", page: ["3", "9"], brand: "Dove" });
  assert.equal(f.sort, "price-asc");
  assert.equal(f.availability, "in-stock");
  assert.equal(f.page, 3);
  assert.equal(f.brand, "Dove");
});

test("applyCatalogueQuery filters by brand case-insensitively", () => {
  const r = applyCatalogueQuery(items, { brand: "pond's", sort: "featured", availability: "all", page: 1 });
  assert.deepEqual(r.items.map((i) => i.id), ["2", "4"]);
  assert.equal(r.total, 2);
});

test("applyCatalogueQuery in-stock filter removes zero-stock products", () => {
  const r = applyCatalogueQuery(items, { brand: "", sort: "featured", availability: "in-stock", page: 1 });
  assert.ok(r.items.every((i) => i.stock > 0));
  assert.equal(r.total, 4);
});

test("applyCatalogueQuery sorts by price both ways without mutating input", () => {
  const before = items.map((i) => i.id).join(",");
  const asc = applyCatalogueQuery(items, { brand: "", sort: "price-asc", availability: "all", page: 1 });
  const desc = applyCatalogueQuery(items, { brand: "", sort: "price-desc", availability: "all", page: 1 });
  assert.deepEqual(asc.items.map((i) => i.price), [10, 30, 45, 90, 150]);
  assert.deepEqual(desc.items.map((i) => i.price), [150, 90, 45, 30, 10]);
  assert.equal(items.map((i) => i.id).join(","), before);
});

test("applyCatalogueQuery paginates and clamps out-of-range pages", () => {
  const many: Listable[] = Array.from({ length: 50 }, (_, i) => ({
    id: String(i), name: `P${i}`, brandName: null, price: i, stock: 1,
  }));
  const p2 = applyCatalogueQuery(many, { brand: "", sort: "featured", availability: "all", page: 2 });
  assert.equal(p2.items.length, PAGE_SIZE);
  assert.equal(p2.pageCount, 3);
  assert.equal(p2.items[0].id, "24");
  const beyond = applyCatalogueQuery(many, { brand: "", sort: "featured", availability: "all", page: 99 });
  assert.equal(beyond.page, 3);
  assert.equal(beyond.items.length, 2);
});

test("empty result still reports one page", () => {
  const r = applyCatalogueQuery([], { brand: "", sort: "featured", availability: "all", page: 4 });
  assert.equal(r.total, 0);
  assert.equal(r.pageCount, 1);
  assert.equal(r.page, 1);
  assert.deepEqual(r.items, []);
});

test("distinctBrands returns unique sorted names and skips null brands", () => {
  assert.deepEqual(distinctBrands(items), ["Dove", "Lux", "Pond's"]);
});

test("buildCatalogueHref keeps filters, applies overrides and drops defaults", () => {
  const current = { q: "soap", brand: "Lux", sort: "price-asc" as const, availability: "all" as const, page: 3 };
  assert.equal(
    buildCatalogueHref("/search", current, { page: 1 }),
    "/search?q=soap&brand=Lux&sort=price-asc",
  );
  assert.equal(
    buildCatalogueHref("/search", current, { sort: "featured", brand: "", page: 1, q: "" }),
    "/search",
  );
  assert.equal(
    buildCatalogueHref("/categories/fmcg", { availability: "in-stock", page: 1 } as never, {}),
    "/categories/fmcg?avail=in-stock",
  );
});

test("quantityBounds: min is MOQ, max is min(stock, cap)", () => {
  assert.deepEqual(quantityBounds({ moq: 6, maxOrderQty: 50, stock: 20 }), { min: 6, max: 20, step: 1 });
  assert.deepEqual(quantityBounds({ moq: 6, maxOrderQty: 10, stock: 20 }), { min: 6, max: 10, step: 1 });
  assert.deepEqual(quantityBounds({ moq: 6, maxOrderQty: null, stock: 100 }), { min: 6, max: 100, step: 1 });
});

test("quantityBounds: stock below MOQ means not orderable", () => {
  assert.equal(quantityBounds({ moq: 12, stock: 5 }).max, 0);
  assert.equal(quantityBounds({ moq: 1, stock: 0 }).max, 0);
});

test("quantityBounds: MOQ of zero or junk is treated as 1", () => {
  assert.equal(quantityBounds({ moq: 0, stock: 4 }).min, 1);
  assert.equal(quantityBounds({ moq: Number.NaN, stock: 4 }).min, 1);
});

test("clampQuantity enforces MOQ floor and stock/cap ceiling", () => {
  const b = quantityBounds({ moq: 6, maxOrderQty: 20, stock: 100 });
  assert.equal(clampQuantity(1, b), 6);
  assert.equal(clampQuantity(999, b), 20);
  assert.equal(clampQuantity(9.9, b), 9);
  assert.equal(clampQuantity(Number.NaN, b), 6);
  assert.equal(clampQuantity(5, quantityBounds({ moq: 12, stock: 3 })), 0);
});
