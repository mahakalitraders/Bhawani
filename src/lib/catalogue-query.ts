/**
 * Pure catalogue query helpers: filtering, sorting, pagination and quantity
 * bounds for storefront listing pages. No I/O, no React — fully unit-testable.
 *
 * These helpers only shape data that the server has ALREADY returned through
 * RLS-protected queries/RPCs. They never decide prices: the displayed price
 * always comes from the server, and the cart is re-verified at checkout.
 */

export const PAGE_SIZE = 24;

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export type Availability = "all" | "in-stock";

export interface CatalogueFilters {
  q: string;
  brand: string;
  sort: SortValue;
  availability: Availability;
  page: number;
}

/** Minimal shape the helpers need; `Product` satisfies it. */
export interface Listable {
  id: string;
  name: string;
  brandName?: string | null;
  price: number;
  stock: number;
}

type Raw = Record<string, string | string[] | undefined>;

function firstValue(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

/** Parse and sanitise URL search params. Unknown values fall back to defaults. */
export function parseCatalogueParams(raw: Raw): CatalogueFilters {
  const sortRaw = firstValue(raw.sort);
  const sort = SORT_OPTIONS.some((o) => o.value === sortRaw) ? (sortRaw as SortValue) : "featured";
  const availability: Availability = firstValue(raw.avail) === "in-stock" ? "in-stock" : "all";
  const pageNum = Math.floor(Number(firstValue(raw.page)));
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? Math.min(pageNum, 10_000) : 1;
  return {
    q: firstValue(raw.q).trim().slice(0, 120),
    brand: firstValue(raw.brand).trim().slice(0, 120),
    sort,
    availability,
    page,
  };
}

/** Build a relative href that keeps current filters and applies overrides. Empty/default values are dropped. */
export function buildCatalogueHref(
  base: string,
  current: Partial<CatalogueFilters>,
  overrides: Partial<CatalogueFilters> & { category?: string } = {},
): string {
  const merged = { ...current, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.brand) params.set("brand", merged.brand);
  if (merged.sort && merged.sort !== "featured") params.set("sort", merged.sort);
  if (merged.availability === "in-stock") params.set("avail", "in-stock");
  if (merged.page && merged.page > 1) params.set("page", String(merged.page));
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/** Distinct brand names present in a result set, sorted, for filter chips. */
export function distinctBrands(items: Listable[]): string[] {
  const set = new Set<string>();
  for (const i of items) if (i.brandName) set.add(i.brandName);
  return [...set].sort((a, b) => a.localeCompare(b, "en-IN"));
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

/**
 * Apply brand/availability filters, sort, then paginate.
 * Page numbers beyond the last page clamp to the last page.
 */
export function applyCatalogueQuery<T extends Listable>(
  products: T[],
  filters: Pick<CatalogueFilters, "brand" | "sort" | "availability" | "page">,
  pageSize: number = PAGE_SIZE,
): PagedResult<T> {
  let list = products;
  if (filters.brand) {
    const b = filters.brand.toLowerCase();
    list = list.filter((p) => (p.brandName ?? "").toLowerCase() === b);
  }
  if (filters.availability === "in-stock") {
    list = list.filter((p) => p.stock > 0);
  }
  list = [...list];
  switch (filters.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name, "en-IN"));
      break;
    default:
      // "featured": keep the server order (is_featured desc, created_at desc).
      break;
  }
  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, filters.page), pageCount);
  const start = (page - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total, page, pageCount };
}

export interface QuantityBounds {
  /** Smallest orderable quantity (MOQ). */
  min: number;
  /** Largest orderable quantity right now. 0 means not orderable. */
  max: number;
  /** Stepper increment. */
  step: number;
}

/**
 * Quantity limits for the purchase control.
 * - min is the MOQ (at least 1).
 * - max is the lower of the per-order cap and the available stock.
 * - when stock is below the MOQ, max is 0 (cannot be ordered).
 */
export function quantityBounds(input: {
  moq: number;
  maxOrderQty?: number | null;
  stock: number;
}): QuantityBounds {
  const min = Math.max(1, Math.floor(input.moq || 1));
  const stock = Math.max(0, Math.floor(input.stock || 0));
  const cap = input.maxOrderQty && input.maxOrderQty > 0 ? Math.floor(input.maxOrderQty) : Infinity;
  const max = Math.min(stock, cap);
  if (max < min) return { min, max: 0, step: 1 };
  return { min, max, step: 1 };
}

/** Clamp a requested quantity into the orderable range. Non-finite input resolves to min. */
export function clampQuantity(requested: number, bounds: QuantityBounds): number {
  if (bounds.max === 0) return 0;
  if (!Number.isFinite(requested)) return bounds.min;
  const q = Math.floor(requested);
  return Math.min(bounds.max, Math.max(bounds.min, q));
}
