/** Pure validation for the two-field Add Brand form. Used by the server action and tests. */
export const LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const LOGO_MAX_BYTES = 5 * 1024 * 1024;
export const LOGO_EXT: Record<(typeof LOGO_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Collapse whitespace and trim. */
export function normalizeBrandName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

export function validateBrandName(name: string): string | null {
  if (name.length < 2 || name.length > 80) return "Enter a brand name between 2 and 80 characters.";
  return null;
}

export function validateLogo(file: { size: number; type: string } | null): string | null {
  if (!file || file.size === 0) return "Upload a brand logo or photo.";
  if (!(LOGO_TYPES as readonly string[]).includes(file.type)) return "Logo must be a JPG, PNG or WebP image.";
  if (file.size > LOGO_MAX_BYTES) return "Logo must be 5 MB or smaller.";
  return null;
}

/** Candidate slug sequence: base, base-2, base-3 … Caller picks the first unused one. */
export function slugCandidates(base: string, count: number): string[] {
  const out = [base];
  for (let n = 2; out.length < count; n++) out.push(`${base}-${n}`);
  return out;
}
