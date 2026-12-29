import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeBrandName,
  slugCandidates,
  validateBrandName,
  validateLogo,
  LOGO_EXT,
  LOGO_MAX_BYTES,
} from "../src/lib/brand-validation.ts";

test("brand name is trimmed and whitespace collapsed", () => {
  assert.equal(normalizeBrandName("  Pond's   Bright  "), "Pond's Bright");
});

test("brand name length bounds", () => {
  assert.notEqual(validateBrandName("A"), null);
  assert.equal(validateBrandName("AB"), null);
  assert.equal(validateBrandName("x".repeat(80)), null);
  assert.notEqual(validateBrandName("x".repeat(81)), null);
});

test("logo must be an allowed image type and within 5 MB", () => {
  assert.equal(validateLogo({ size: 1000, type: "image/png" }), null);
  assert.equal(validateLogo({ size: 1000, type: "image/webp" }), null);
  assert.notEqual(validateLogo({ size: 1000, type: "application/pdf" }), null);
  assert.notEqual(validateLogo({ size: 1000, type: "image/svg+xml" }), null);
  assert.equal(validateLogo({ size: LOGO_MAX_BYTES, type: "image/jpeg" }), null);
  assert.notEqual(validateLogo({ size: LOGO_MAX_BYTES + 1, type: "image/jpeg" }), null);
  assert.notEqual(validateLogo({ size: 0, type: "image/png" }), null);
  assert.notEqual(validateLogo(null), null);
});

test("file extensions map from MIME type", () => {
  assert.equal(LOGO_EXT["image/jpeg"], "jpg");
  assert.equal(LOGO_EXT["image/webp"], "webp");
});

test("slug candidates produce base then numbered suffixes", () => {
  assert.deepEqual(slugCandidates("lux", 3), ["lux", "lux-2", "lux-3"]);
  assert.deepEqual(slugCandidates("lux", 1), ["lux"]);
});
