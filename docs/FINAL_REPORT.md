# Maharani Mart — Final Completion Report (evidence-based)

- Product: Maharani Mart · Legal/billing: Maa Kali Enterprises · Market: Gaya District, Bihar (INR, Asia/Kolkata)
- Repo: mahakalitraders/Bhawani · Branch: arena/f0498f41-bhawani · Commit: 969ebe6 (on 67133c1 initial)
- Supabase: project maharani (poffxqyqemqlinqbkvau, ap-south-1)

## Verified baseline (re-checked live this session)
- Migrations listed live: 20261228000001_initial_schema, 0002_rls, 0003_storage + new 0004_complete_workflows, 0005_owner_and_catalogue_rpcs, 0006_place_order_invoice_rpcs — PASS
- 40 public tables, RLS enabled 40/40 (pg_tables/pg_class query) — PASS
- Storage buckets pre-existing: product-images, category-images, banners (public), kyc-documents (private) — PASS (prior session; policies in 0003)
- Business data counts live: products 0, retailer_profiles 0, profiles 0 — zero demo data retained — PASS
- Permissions seeded: 17 keys, 5 system roles — PASS
- Auth config live: email enabled, autoconfirm false, phone auth disabled, password min 6, OTP length 8 — PASS (config inspection)
- SMTP: host in config is "https://gmail.com" which is NOT a valid SMTP host (expected smtp.gmail.com). No delivery test with a real owner inbox was performed. — BLOCKED/FAIL config. Owner must correct SMTP host in Supabase Auth settings and then send a real test email. (No secret values are recorded here.)

## Authentication (all resolve to the same Supabase Auth identity)
1. Email + Password — IMPLEMENTED (server action, generic errors, inactive-account sign-out). Live login NOT TESTED (no owner test account exists; profiles=0).
2. Mobile + Password — IMPLEMENTED securely without SMS OTP: server-only lookup of the linked profile by 10-digit mobile (service-role, server side only, email never returned to client), then Supabase signInWithPassword. No client lookup, no public enumeration endpoint, generic errors. Requires SUPABASE_SERVICE_ROLE_KEY in server env (present in Vercel integration). Live login NOT TESTED (no account).
   Note: native Supabase phone sign-in was NOT enabled because external_phone_enabled=false and enabling phone signup would turn on phone OTP flows the owner rejected. The server-mediated method above is documented here as the minimum safe alternative; owner decision: accept this method, or approve enabling native phone-auth with an SMS provider (paid/unapproved — not done).
3. Email OTP — IMPLEMENTED (signInWithOtp shouldCreateUser=false, verifyOtp type=email, 60s resend cooldown client-side, Supabase rate limits server-side, generic errors). Live delivery NOT TESTED until SMTP host is corrected (above).

Registration creates profiles.phone + a pending retailer_profiles row + address via handle_new_user trigger (migration 0005). Password reset → /reset-password (updateUser). Suspended/inactive: inactive profiles are signed out; suspended retailers are blocked by place_order RPC + checkout checks under every login method.

## Owner bootstrap
claim_first_owner() RPC: succeeds only if no active owner exists; writes audit row; revoked from public, granted to authenticated. UI in /admin/settings. NOT TESTED live (no account). Public signup cannot set is_owner (trigger never sets it; profiles_update policy freezes is_owner).

## Orders / inventory / invoices / finance (RPC-verified functions exist, prosecdef=true)
- place_order(): validates approved retailer, MOQ/max, slab/retailer/base pricing server-side, stock lock per warehouse, atomic reservation + stock_movements, idempotency_key dedupe, COD default, CREDIT checks limit/enabled and writes ledger debit. — code PASS, live E2E NOT TESTED (no retailer/product/stock records; creating fake ones would violate zero-demo-data).
- generate_invoice(): FY sequential (advisory lock), CGST/SGST for Bihar else IGST, billing snapshot from business_settings.company (blank until owner completes). PDF rendering: NOT IMPLEMENTED as downloadable PDF (invoice data view only) — gap documented.
- Inventory adjust: server action blocks negative stock, writes stock_movements; returns completion restocks.

## 22 admin modules — all have real pages + server actions with permission guards
1 Dashboard (live counts) PASS · 2 Retailers&KYC (approve/reject/suspend/reactivate, KYC review) PASS-code · 3 Staff&Departments PASS-code · 4 Roles&Permissions (self-modify blocked) PASS-code · 5 Categories PASS-code · 6 Brands PASS-code · 7 Products&Pricing (slab, retailer price, image upload to Storage) PASS-code · 8 Warehouses PASS-code · 9 Inventory&Batches PASS-code · 10 Orders COD (status + cancel releases stock) PASS-code · 11 Returns PASS-code · 12 GST Invoices PASS-code (PDF gap) · 13 Finance&Credit PASS-code · 14 Ledger&Collections PASS-code · 15 GST Reports (live totals) PASS-code · 16 Banners PASS-code · 17 Promotions PASS-code · 18 Notifications PASS-code · 19 Product Requests PASS-code · 20 Analytics (live aggregates) PASS-code · 21 Audit Logs PASS-code · 22 Business Settings PASS-code
"PASS-code" = implemented + typecheck/build pass; live CRUD NOT TESTED against records because DB intentionally contains zero business records and no test accounts were created (would require owner-approved test account + data, then cleanup).

## Android
- Capacitor scaffold generated (android/, appId com.maharanimart.app, MainActivity, splash/mipmap resources) — PASS (source)
- APK/AAB build: `./gradlew assembleDebug` → "ERROR: JAVA_HOME is not set and no 'java' command could be found" — BLOCKED. Needs JDK 17 + Android SDK on a build machine; then set CAPACITOR_SERVER_URL and run npx cap sync && ./gradlew assembleRelease/bundleRelease. No APK is claimed.

## Vercel
- Project bhawani (prj_cgSClT5vC35JDrmJPQhYWVje7bMn) linked to GitHub; production branch main (old initial commit only — new code is on arena branch, NOT deployed to production).
- DEFECT FOUND: Supabase integration env vars target [preview, production] — preview would read production DB. Owner must create a separate preview Supabase project and retarget preview env vars before any preview deploy. — FAIL/BLOCKED for preview safety.
- gitProviderOptions.createDeployments=disabled, so pushing the arena branch did not trigger a deployment.

## Build / lint / audit (this session)
- next 15.5.31 · npm run typecheck PASS · npm run build PASS (32 routes/pages + middleware) · npx eslint . 0 errors, 1 warning (postcss anonymous default export)
- Production server smoke: /, /login, /register, /forgot-password, /reset-password, /categories, /search, /cart, /orders, /account, /admin, /help → HTTP 200; /admin/retailers unauthenticated → 307 to login.
- npm audit: 8 vulnerabilities (4 moderate, 3 high, 1 critical). All fixes require breaking majors (@capacitor/cli 8/9, next 16 for nested postcss, zod 4). Not applied blindly per instructions. — FAIL (unresolved, owner decision to schedule major upgrades)

## Remaining owner decisions (exact)
1. Fix Supabase SMTP host (smtp.gmail.com) + verify with a real inbox test; rotate any SMTP credential that was ever shared in screenshots/logs (do not paste secrets into chat).
2. Create+verify owner account → claim first owner in /admin/settings.
3. Accept server-mediated Mobile+Password (implemented) OR approve native phone auth changes.
4. Create separate preview Supabase project; retarget Vercel preview env; add site/redirect URLs (auth allow-list currently site_url=http://localhost:3000, uri_allow_list empty — must add deployed origins + /auth/callback).
5. Complete Business Settings legal/GSTIN/contact (blank by design).
6. Approve creating one clearly-marked TEST retailer/product/stock cycle for live E2E, or accept NOT TESTED status.
7. Schedule breaking dependency upgrades (audit) as a separate tested change.
8. Build Android on JDK17+SDK machine; set CAPACITOR_SERVER_URL.
9. Invoice PDF rendering (gap) — approve implementation approach.
10. Approve production deployment/merge when ready (not done).

---

## Update — Master Completion Pass 2 (security + migration reconciliation)

### Migration reconciliation (Phase 3)
- Live ledger verified: 0001, 0002, 0003, 0004, 0005, 0006, + new 0007.
- Local files now match live history 1-to-1: split the earlier combined
  `20261228000004_complete_workflows.sql` into canonical 0004 (seed+policies),
  0005 (owner/catalogue RPCs), 0006 (place_order/invoice RPCs), exactly as applied.
- New `20261228000007_owner_bootstrap_hardening.sql` applied live (see below).

### First-owner security fix (Phase 2) — CRITICAL FIX APPLIED
- Finding: original `claim_first_owner()` let ANY authenticated user claim
  owner while none existed. Fixed before any owner registration:
  old no-arg function dropped; new `claim_first_owner(p_token text)` requires
  (a) authenticated caller, (b) no owner exists (checked under
  `pg_advisory_xact_lock('maharani:first-owner')` — race-safe), (c) SHA-256
  hash of the owner's one-time token pre-stored by the owner in
  `business_settings.owner_bootstrap_token_hash` (hash only, never the token).
- Negative test executed live: unauthenticated call rejected
  `P0001: Not authenticated`; owners count remains 0.
- Owner steps (SQL Editor, once): store hash via
  `digest('<TOKEN>','sha256')`, register/verify owner email, sign in,
  Admin → Business Settings → enter token once. Token is never stored/logged by the app.

### Other fixes this pass
- Invoice PDF: `GET /api/invoices/[id]/pdf` (pdf-lib) — retailer/finance/owner
  only, unauthenticated returns 401 (verified live locally), data from the
  issued invoice snapshot; linked from Admin Invoices + retailer Orders.
- KYC upload: onboarding form now uploads to private `kyc-documents`
  (`<user_id>/...`, type/size validated) + creates `retailer_kyc` row.
- Product image upload: MIME allowlist + 5MB cap enforced server-side.
- Middleware: `/notifications`, `/requests`, `/account/onboarding` protected.
- Unit tests: `tests/pricing.test.ts` (node:test) — GST rounding, slab pricing,
  CGST/SGST vs IGST, FY labels, mobile normalisation: 5/5 PASS (`npm test`).

### SMTP / auth (Phase 4)
- SMTP host now correctly `smtp.gmail.com:465` (config inspection PASS).
  Delivery/OTP/reset live tests: NOT TESTED (needs a real owner inbox; no test
  account exists and records must not be created in production).
- Auth redirect allow-list still localhost-only — owner must add deployed
  origins before go-live. Mobile+password remains the secure server-mediated
  method (no SMS OTP, no client lookup).

### Dependencies (Phase 5)
Fresh audit unchanged: 8 vulns (1 critical tar via @capacitor/cli dev tooling,
3 high incl. next-bundled postcss + zod, 4 moderate glob/minimatch via
capacitor cli). All fixes force breaking majors — not applied blindly.
Runtime exposure is build/dev-tooling only for tar/glob; Next postcss is
build-time CSS processing. → FAIL (documented, owner-scheduled upgrade).

### Deployment verdict (pass 2)
DEPLOYMENT BLOCKED — gates not met: SMTP delivery unverified with a real
inbox, Preview still shares production Supabase env, audit critical remains,
live auth/E2E workflows NOT TESTED in an isolated project, owner not yet
bootstrapped. No production deployment was forced. Android still BLOCKED
(no JDK/Android SDK: `NO_JAVA`, no `/usr/lib/jvm`).
