# DAWACARE — Pharmacie en ligne (Algérie)

Premium single-vendor online pharmacy for Algeria: storefront (FR / AR / EN with RTL),
real Supabase backend, staff admin with role-based permissions, transactional stock
management and a fully server-authorised order workflow.

> **Status: feature-complete codebase, NOT production-cleared.** The database migrations
> have **not been applied or verified against a live Supabase project** in this
> environment (no Docker / no credentials), and no runtime auth/RLS/checkout testing has
> been possible. See [Testing](#testing) and [Pre-launch checklist](#pre-launch-checklist).

---

## 1. Stack

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, `proxy.ts`, async cookies/params)      |
| UI         | React 19, lucide-react, hand-written CSS (no Tailwind classes in markup) |
| Backend    | Supabase (Postgres 15, Auth with TOTP MFA, Storage, RLS, RPCs) |
| Validation | zod on every server action input                               |
| Tests      | Vitest (pure logic)                                            |

Design system: white/ivory surfaces, deep emerald (`#064b38`), restrained gold accents.
No gradients, no glassmorphism, no fabricated data — every list has real empty/loading/
error states.

## 2. Requirements

- Node.js ≥ 20.9
- npm
- A Supabase project (separate **development** and **production** projects)
- Supabase CLI (for migrations) — requires Docker locally, or use the SQL editor /
  linked remote database for applying migrations

## 3. Setup

### 3.1 Install

```bash
npm install
```

### 3.2 Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable                              | Where used | Notes                                              |
| ------------------------------------- | ---------- | -------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`            | browser + server | Project URL                                  |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` **or** `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server | Publishable key (`sb_publishable_…` or legacy anon) |
| `SUPABASE_SECRET_KEY` **or** `SUPABASE_SERVICE_ROLE_KEY` | server only | Service secret. **Never** `NEXT_PUBLIC_`, never in the browser |
| `NEXT_PUBLIC_SITE_URL`                | server     | Canonical URL for auth e-mail redirects            |
| `ADMIN_BOOTSTRAP_EMAILS`              | ops only   | Optional convenience list, not read by the app     |

Without these variables the app still builds and renders a **local preview mode**:
the storefront runs on a demonstration catalogue (`lib/demo/catalog.ts`, images in
`public/images/`, credits in `public/images/CREDITS.json`), a "Explore in preview
mode" entry appears on the login page, checkout creates a browser-stored demo order
with a WhatsApp order message, and the admin stays unavailable. Preview data is used
**only** while Supabase is unconfigured — with a configured project everything reads
from the database and the demo layer is never consulted.

### 3.3 Apply migrations (in order)

```bash
supabase link --project-ref <ref>
supabase db push          # applies supabase/migrations/*.sql in filename order
```

Files, in order:

1. `20261203000100_schema.sql` — enums, tables, indexes, triggers
2. `20261203000200_functions_views.sql` — RPCs (`place_order`, `transition_order`,
   `adjust_stock`, `record_payment`, `set_order_payment_status`, `staff_has_permission`, …)
   and owner-rights storefront views (`storefront_products`, `storefront_categories`,
   `storefront_delivery_zones`, `public_settings`)
3. `20261203000300_rls.sql` — RLS enabled on **every** exposed table, deny-by-default
   policies, grants
4. `20261203000400_reference_data.sql` — all **69** Algerian wilayas (official list
   after Law N° 26-06 of April 2026, which added 11 wilayas to the previous 58)
   + store settings
5. `20261203000500_storefront_search.sql` — storefront search RPC

`supabase/config.toml` is included for local development (`supabase start`; needs Docker).

### 3.4 Storage bucket

Create a **public** storage bucket named `product-images` (Product images are uploaded
through a server-only service client that validates MIME type and size; bucket path
parsing assumes `…/storage/v1/object/public/product-images/…`).

### 3.5 Communes

Wilayas are seeded, and so are the **1,541 official communes** across the 69 wilayas
(Law N° 26-06 of 4 April 2026, Journal Officiel N° 25 of 5 April 2026), via
`20261204000200_communes_data.sql`. `docs/communes-template.csv` documents the import
format if you need to load a newer official list.

### 3.6 Bootstrap the first owner

Staff roles live in `public.staff_members` and are **never** user-editable metadata.
Create the first owner with trusted SQL (Supabase SQL editor / psql as postgres role):

```sql
-- after the account exists (sign up via the app or invite in the dashboard)
insert into public.staff_members (user_id, role, is_active)
select id, 'owner', true
from auth.users
where email = 'owner@yourdomain.tld'
on conflict (user_id) do update set role = 'owner', is_active = true;
```

The first owner then enrols TOTP MFA at `/mfa/setup` — every privileged RPC requires
`auth.jwt()->>'aal' = 'aal2'`, and the admin area additionally gates on it.

### 3.7 Run

```bash
npm run dev        # http://localhost:3000
```

## 4. Commands

| Command             | What it does                            |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Dev server                              |
| `npm run build`     | Production build                        |
| `npm run start`     | Serve the production build              |
| `npm run typecheck` | `tsc --noEmit`                          |
| `npm run lint`      | `eslint .` (flat config, 0 warnings)    |
| `npm test`          | Vitest unit tests                       |
| `npm run test:watch`| Vitest watch mode                       |
| `npm run db:push`   | `supabase db push` (migrations)         |
| `npm run db:diff`   | `supabase db diff`                      |
| `npm run db:lint`   | `supabase db lint`                      |

## 5. Architecture

### 5.1 Internationalisation

- Locales: `fr` (default), `ar`, `en`; cookie `dc_locale`; Arabic renders RTL
  (`<html dir="rtl">`), IBM Plex Sans Arabic loaded for Arabic text.
- Every user-facing string lives in the FR/AR/EN dictionary
  (`lib/i18n/dictionary.ts`); product/category names use `name_fr`/`name_ar`/`name_en`
  columns with French fallback (`lib/i18n/localize.ts`).
- The **admin stays French-only (LTR)** by design.

### 5.2 Auth, roles and permissions

- Supabase Auth (e-mail/password) with TOTP MFA; Next 16 `proxy.ts` refreshes
  sessions, guards `/admin`, `/account`, `/checkout`, and sets a strict CSP
  (nonce + `strict-dynamic`) plus security headers.
- Roles: `owner`, `admin`, `pharmacist`, `operations`, `support`
  (matrix in `lib/permissions.ts`, mirrored by `staff_has_permission` in SQL).
- Authorisation is **server-side only**: admin pages/actions resolve the viewer through
  `getAdminContext` (states: `unconfigured`, `database`, `anonymous`, `not_staff`,
  `mfa_setup_required`, `mfa_required`, `ready`).
- Client boundaries: storefront reads use public owner-rights views (safe columns
  only); privileged SQL RPCs reject non-AAL2 JWTs; admin writes are audited to
  `audit_logs`.

### 5.3 Order workflow

```
submitted → pending_review → confirmed → preparing → dispatched → delivered
     ↘ rejected            ↘ cancelled            ↘ failed_delivery
```

- Transitions are enforced **in SQL** (`transition_order`): only sequential forward
  steps, plus the documented failure exits.
- Payment status is tracked separately (`unpaid → pending → paid → partially_refunded
  → refunded`, or `failed`).
- The WhatsApp contact link is only rendered **after the order exists server-side**.

### 5.4 Inventory model

- `inventory` holds `physical / reserved / available` quantities.
- Checkout (`place_order`) transactionally reserves stock; cancellation/rejection
  releases the reservation; fulfilment (entering `preparing`) deducts physical stock
  exactly once and converts reservations to sales.
- Batch/expiry tracking: expired batches block fulfilment; receipts
  (`adjust_stock`) can create/extend batches by batch number and expiry date.

### 5.5 Data integrity

- Prices, delivery fees, promotions and stock are **re-read server-side** at checkout —
  the client cart is a preview only.
- Checkout is idempotent (`place_order(p_items, p_address_id, p_promo_code,
  p_customer_note, p_idempotency_key)`).
- Every admin mutation validates input with zod, checks the permission, performs the
  operation through the user-scoped server client (so RLS + AAL2 apply) or the service
  client (catalogue/procurement/settings, behind an explicit permission gate), and
  writes an audit log entry.

## 6. Testing

```bash
npm test        # 85 unit tests, all passing
```

Covered: zod schemas (auth, checkout, catalogue, inventory, payments, settings),
role/permission matrix, DZD/date formatting, status tones, locale/RTL handling,
field-localisation fallbacks, error-key mapping, canonical order/payment sequences.

**Limitation (stated honestly):** the tests cover pure logic only. The SQL layer —
RLS policies, `staff_has_permission`, `place_order`, `transition_order`, `adjust_stock`,
`record_payment` — is **unexecuted and unverified** because no Supabase project or
Docker was available in this environment. See `tests/README.md`.

## 7. Pre-launch checklist

Before any real traffic:

1. Apply migrations to a real project; run `supabase db lint`; verify every table has
   RLS enabled (`select * from pg_tables where relrowsecurity = false`).
2. Test the no-configuration states, sign-up/confirm/reset, MFA enrolment + challenge,
   AAL2 enforcement on privileged RPCs.
3. Pen-test RLS/IDOR: cross-customer order/address access, staff-role escalation via
   metadata, direct RPC calls without AAL2.
4. Test the stock race: concurrent checkouts must not oversell (reservation path);
   verify release on cancel and exactly-once deduction at fulfilment.
5. Test price tampering: modified client carts must not change server totals.
6. Refine `getAdminDashboard` customer count (currently counts all profiles, which may
   include staff). Import real commune data (see 3.5) — preview mode replaces the
   commune select with a free-text field, production checkout requires it.
7. Complete an OWASP ASVS **Level 2** review; run `npm run build` in a clean checkout.
8. **Legal/regulatory review** for online pharmacy sales in Algeria (restricted
   products, prescription rules, pricing/labels, data protection) — outside the scope
   of this codebase.

## 8. Known limitations

- Migrations unapplied (no Docker/credentials here); SQL written but unverified at
  runtime.
- Communes intentionally empty until real data is imported (see 3.5).
- No demo products seeded **in the database** — with Supabase configured the storefront
  shows honest empty states until the catalogue is populated in `/admin/products`. The
  demonstration catalogue exists only for the no-database preview mode (see 3.2).
- Demo product/category photos come from Wikimedia Commons (freely licensed);
  attribution in `public/images/CREDITS.json`. Replace them with your own photos via
  `/admin/products` in production.
- No git history in this environment; all changes are working-tree files.
- Payments are COD/bank-transfer reconciliation only; no online payment gateway yet.
