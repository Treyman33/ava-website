-- Applied to the dedicated private budget project only.
create table public.budget_chat_threads (
 id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 financial_scope boolean not null,
 turns jsonb not null check (jsonb_typeof(turns)='array' and jsonb_array_length(turns) between 1 and 100 and octet_length(turns::text)<=1048576),
 revision integer not null default 1 check (revision>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index budget_chat_threads_owner_updated on public.budget_chat_threads(user_id,updated_at desc);
alter table public.budget_chat_threads enable row level security;
revoke all on public.budget_chat_threads from public,anon,authenticated;
grant select,insert,update,delete on public.budget_chat_threads to authenticated;
create policy budget_chat_owner on public.budget_chat_threads for all to authenticated
 using (user_id=(select auth.uid()) and exists(select 1 from public.budget_beta_members m where m.user_id=(select auth.uid())))
 with check (user_id=(select auth.uid()) and exists(select 1 from public.budget_beta_members m where m.user_id=(select auth.uid())));
