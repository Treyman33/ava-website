# Ava budget development preview

Development branch only. No public navigation link. Run `npm ci` and `npm run dev`, then visit /budget. For a protected preview deployment only, set VITE_BUDGET_DEMO=true. Do not set that flag in production. The production route otherwise fails closed. Add X-Robots-Tag noindex, nofollow at the hosting layer before deployment.

The demo is in-memory and uses fictional data. It does not access Supabase, store photos, or call OpenAI. The monthly model is intentionally preliminary (no payment dates, debt amortization or tuition schedule). Run `node --test src/budget/engine.test.js`. Do not use for real decisions until validated.

Database: dedicated project fznilnzdgsaxcgpqneuj only. The SQL in supabase/budget-foundation.sql is the initial hosted schema. All tables use owner-only RLS and explicit authenticated grants. Next: invite-only authentication, real account data workflows, planned dates, private photo storage with permission, backend AI consent and spending limits. No API secrets in source or VITE_ variables. No public signup in production.
