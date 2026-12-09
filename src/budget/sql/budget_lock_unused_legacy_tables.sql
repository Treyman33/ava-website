-- Defense in depth: no application uses these seven normalized tables. Retain RLS and schema for future migration.
revoke all privileges on table public.accounts, public.account_snapshots, public.budget_items, public.income_sources, public.planned_events, public.profiles, public.user_preferences from public, anon, authenticated;
