# Tests

Unit tests for the pure, database-free logic of DAWACARE:

- `validation.test.ts` — zod input schemas (auth, checkout, catalogue, inventory, payments, settings).
- `permissions.test.ts` — staff role → permission matrix.
- `format.test.ts` — DZD/date formatting and status tone helpers.
- `i18n.test.ts` — locale normalisation, RTL, field localisation fallbacks, error-key mapping.
- `order-workflow.test.ts` — canonical order/payment status sequences.

## Important limitation

**The database layer is NOT covered by these tests.** The SQL migrations under
`supabase/migrations/` (including `place_order`, `transition_order`, `adjust_stock`,
`record_payment`, RLS policies and `staff_has_permission`) have not been applied to any
live database in this environment (Docker / Supabase credentials unavailable), so they
remain unexecuted and unverified. The order-status transition rules enforced in SQL are
therefore only asserted here at the documentation level (canonical ordering), not as
executable behaviour. Before release, run:

- `supabase db reset` (or `supabase db push`) against a real project, then
- integration tests covering RLS/IDOR, stock reservation races, price tampering,
  MFA-gated privileged RPCs, and the cancelled/rejected release paths.

## Run

```bash
npm test
npm run test:watch
```
