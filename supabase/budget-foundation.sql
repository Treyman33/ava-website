-- Initial hosted budget schema; no financial records or user accounts seeded.
begin;
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 display_name text not null default 'Ava',
 graduation_date date,
 cash_reserve_cents bigint not null default 0 check (cash_reserve_cents >= 0),
 created_at timestamptz not null default now()
);
create table public.accounts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 name text not null check (length(trim(name)) between 1 and 100),
 kind text not null check (kind in ('checking','savings','credit_card','loan','other_cash')),
 credit_limit_cents bigint check (credit_limit_cents >= 0),
 apr numeric(7,4) check (apr between 0 and 100),
 minimum_payment_cents bigint not null default 0 check (minimum_payment_cents >= 0),
 planned_payment_cents bigint check (planned_payment_cents >= minimum_payment_cents),
 repayment_start date,
 due_day integer check (due_day between 1 and 31),
 archived boolean not null default false,
 unique (id,user_id)
);
create table public.account_snapshots (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 account_id uuid not null,
 effective_date date not null,
 balance_cents bigint not null,
 recorded_at timestamptz not null default now(),
 foreign key (account_id,user_id) references public.accounts(id,user_id) on delete cascade,
 unique (account_id,effective_date)
);
create table public.budget_items (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 name text not null check (length(trim(name)) between 1 and 100),
 monthly_cents bigint not null check (monthly_cents >= 0),
 classification text not null default 'adjustable' check (classification in ('required','adjustable','quality_of_life')),
 protected boolean not null default false,
 due_day integer check (due_day between 1 and 31),
 unique (id,user_id)
);
create table public.income_sources (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 name text not null check (length(trim(name)) between 1 and 100),
 kind text not null check (kind in ('hourly','salary','other')),
 monthly_net_cents bigint not null default 0 check (monthly_net_cents >= 0),
 hourly_cents bigint check (hourly_cents >= 0),
 hours_per_week numeric(5,2) check (hours_per_week between 0 and 168),
 deduction_pct numeric(5,2) check (deduction_pct between 0 and 100)
);
create table public.planned_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 name text not null check (length(trim(name)) between 1 and 150),
 kind text not null check (kind in ('travel','purchase','tuition','aid','loan_disbursement','other')),
 event_date date not null,
 amount_cents bigint not null check (amount_cents >= 0),
 lost_income_cents bigint not null default 0 check (lost_income_cents >= 0),
 status text not null default 'tentative' check (status in ('tentative','confirmed','completed','cancelled'))
);
create table public.user_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 sarcasm integer not null default 7 check (sarcasm between 0 and 10),
 theme text not null default 'light' check (theme in ('light','dark','system')),
 ai_consent boolean not null default false,
 max_work_hours numeric(5,2) check (max_work_hours between 0 and 168)
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select,insert,update,delete on public.profiles to authenticated;
create policy own_rows on public.profiles for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.accounts enable row level security;
revoke all on public.accounts from anon, authenticated;
grant select,insert,update,delete on public.accounts to authenticated;
create policy own_rows on public.accounts for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index accounts_user_id_idx on public.accounts(user_id);
alter table public.account_snapshots enable row level security;
revoke all on public.account_snapshots from anon, authenticated;
grant select,insert,update,delete on public.account_snapshots to authenticated;
create policy own_rows on public.account_snapshots for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index account_snapshots_user_id_idx on public.account_snapshots(user_id);
alter table public.budget_items enable row level security;
revoke all on public.budget_items from anon, authenticated;
grant select,insert,update,delete on public.budget_items to authenticated;
create policy own_rows on public.budget_items for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index budget_items_user_id_idx on public.budget_items(user_id);
alter table public.income_sources enable row level security;
revoke all on public.income_sources from anon, authenticated;
grant select,insert,update,delete on public.income_sources to authenticated;
create policy own_rows on public.income_sources for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index income_sources_user_id_idx on public.income_sources(user_id);
alter table public.planned_events enable row level security;
revoke all on public.planned_events from anon, authenticated;
grant select,insert,update,delete on public.planned_events to authenticated;
create policy own_rows on public.planned_events for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index planned_events_user_id_idx on public.planned_events(user_id);
alter table public.user_preferences enable row level security;
revoke all on public.user_preferences from anon, authenticated;
grant select,insert,update,delete on public.user_preferences to authenticated;
create policy own_rows on public.user_preferences for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

commit;
