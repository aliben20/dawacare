# OpenCode implementation brief — DAWACARE

Continue this existing project; do not replace its visual direction with a generic template.

## Business
DAWACARE is a single-vendor online pharmacy in Algeria. It owns its products and inventory. Currency: DZD. Languages: Arabic, French, English. Orders are submitted online and may initiate WhatsApp contact for staff confirmation. This is not a marketplace and not a physical POS project.

## Design contract
- Luxury healthcare identity: white and ivory workspace, restrained muted gold accents, deep emerald admin sidebar.
- Palette: white #FFFFFF, ivory #F7F6F2, gold #C5A46D, emerald #064B38, charcoal #202720, soft grey #E9ECE8.
- Inter/DM Sans-like Latin typography and IBM Plex Sans Arabic for Arabic.
- Proper RTL layout for Arabic including navigation, forms, tables and checkout.
- Desktop-first admin with genuinely usable mobile order management.
- Avoid gradients, glassmorphism, huge rounded cards, random icons, emoji decoration, fake reviews, fake analytics, fake stock and fabricated discounts.
- Use real empty/loading/error states. No data means no metrics, not invented numbers.
- Accessible labels, keyboard focus, contrast and reduced-motion support.

## Business functionality to implement
1. Storefront: multilingual navigation, search, categories, product listing/detail, cart and checkout.
2. Admin: overview, orders, customers, products, categories/brands, inventory, batches/expiry, stock movements, suppliers/purchase orders, delivery zones, couriers/shipments, promotions, payments/reconciliation, reports, staff/permissions, audit logs, settings.
3. Order workflow: submitted -> pending review -> confirmed -> preparing -> dispatched -> delivered; also rejected/cancelled/failed-delivery states. Payment status is separate from fulfilment status.
4. Inventory: track physical, reserved and available stock. Available = physical - reserved. Reserve transactionally at order placement; release on cancellation; deduct physical stock exactly once on fulfilment. Track batches and expiry where applicable.
5. Delivery: support Algerian wilayas and communes via maintainable reference data; configure fees and service areas rather than hardcoding assumptions.
6. WhatsApp: create a minimal customer communication link only after a server-side order record exists. Opening WhatsApp must not confirm the order.
7. Pharmacy safety: product regulatory classification and prescription requirements. Never expose prescription-only/restricted medicines as unrestricted online checkout products. Obtain Algerian legal and pharmacy compliance review before enabling regulated sales.

## Backend/security requirements
- Use Supabase PostgreSQL and Supabase Auth.
- Never expose service-role/secret keys in browser or NEXT_PUBLIC variables.
- Use server-side authorization on every privileged operation.
- Staff roles are assigned only through trusted server processes, never user-editable user_metadata.
- Enable RLS on every exposed table and explicitly define grants and policies.
- Customer access must be scoped to their own profile, addresses and orders.
- Customers cannot change prices, stock, order status, ownership or staff roles.
- Staff permissions must be checked server-side; require MFA for staff/admin.
- Validate all input on server; use transactions and database constraints for checkout and inventory.
- Protect uploads, apply rate limits, safe errors, secure cookies, CSRF protections where applicable, CSP and security headers.
- Audit sensitive changes: staff access, product price, stock, order status, permissions and configuration.
- Separate development, staging and production.
- Security test IDOR, RLS isolation, privilege escalation, SQLi, XSS, CSRF, brute force, session revocation, malicious uploads, price/stock tampering and API abuse.
- Target OWASP ASVS Level 2. No critical/high findings at release. Do not claim secure until tests are executed.

## Implementation approach
- First inspect the current project and preserve its working structure.
- Implement incrementally; do not generate one giant component.
- Add strict TypeScript types, reusable UI components, form validation and tests.
- Connect each visible action to a real operation. If backend is not configured, show a clear disabled/unavailable state instead of pretending success.
- Do not use fabricated production data. If seed data is needed for local development, label it clearly as demo data and keep it out of production.
- Update README with setup, environment variables, migrations and test instructions.
- Run typecheck, lint, tests and production build; report what passed and what remains incomplete.

Start by reviewing this starter, then propose the first implementation milestone before making destructive architectural changes.
