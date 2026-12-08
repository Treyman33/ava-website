create table public.budget_ai_privacy (
 user_id uuid primary key references auth.users(id) on delete cascade,
 ai_consent boolean not null default false,
 include_finances boolean not null default false,
 consent_version integer not null default 1 check(consent_version=1),
 revision integer not null default 1 check(revision>0),
 updated_at timestamptz not null default now(),
 check(ai_consent or not include_finances)
);
alter table public.budget_ai_privacy enable row level security;
revoke all on public.budget_ai_privacy from public,anon,authenticated;
grant select,insert,update on public.budget_ai_privacy to authenticated;
create policy budget_privacy_owner on public.budget_ai_privacy for all to authenticated
 using(user_id=(select auth.uid()) and exists(select 1 from public.budget_beta_members m where m.user_id=(select auth.uid())))
 with check(user_id=(select auth.uid()) and exists(select 1 from public.budget_beta_members m where m.user_id=(select auth.uid())));