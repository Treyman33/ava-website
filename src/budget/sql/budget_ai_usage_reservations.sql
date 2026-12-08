-- Dedicated Ava Budget project only. Estimates in microdollars; no prompt text.
create schema if not exists budget_internal;
revoke all on schema budget_internal from public,anon,authenticated;
grant usage on schema budget_internal to authenticated;
create table budget_internal.ai_reservations(
 id bigint generated always as identity primary key,
 user_id uuid not null,
 reserved_at timestamptz not null default clock_timestamp(),
 estimated_micro_usd integer not null check(estimated_micro_usd between 7024 and 127024)
);
alter table budget_internal.ai_reservations enable row level security;
revoke all on budget_internal.ai_reservations from public,anon,authenticated;
create index ai_reservation_time on budget_internal.ai_reservations(reserved_at);
create index ai_reservation_user_time on budget_internal.ai_reservations(user_id,reserved_at);
create function budget_internal.reserve_ai_usage(p_estimated_micro_usd integer,p_privacy_revision integer,p_include_finances boolean)
returns text language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 t timestamptz;
 monthly_start timestamptz;
 used bigint;
 recent bigint;
begin
 if uid is null or p_estimated_micro_usd is null or p_estimated_micro_usd not between 7024 and 127024
   or p_privacy_revision is null or p_include_finances is null then return 'denied'; end if;
 if not exists(select 1 from public.budget_beta_members m where m.user_id=uid) then return 'denied'; end if;
 perform pg_catalog.pg_advisory_xact_lock(573204851,85);
 if not exists(select 1 from public.budget_ai_privacy p where p.user_id=uid and p.ai_consent and p.consent_version=1 and p.revision=p_privacy_revision and p.include_finances=p_include_finances) then return 'denied'; end if;
 t:=pg_catalog.clock_timestamp();
 monthly_start:=pg_catalog.date_trunc('month',t at time zone 'UTC') at time zone 'UTC';
 select count(*) into recent from budget_internal.ai_reservations r where r.user_id=uid and r.reserved_at>t-interval '60 seconds';
 if recent>=6 then return 'rate'; end if;
 select coalesce(sum(r.estimated_micro_usd),0) into used from budget_internal.ai_reservations r where r.reserved_at>=monthly_start;
 if used+p_estimated_micro_usd>8000000 then return 'budget'; end if;
 insert into budget_internal.ai_reservations(user_id,reserved_at,estimated_micro_usd) values(uid,t,p_estimated_micro_usd);
 return 'ok';
end;
$$;
revoke all on function budget_internal.reserve_ai_usage(integer,integer,boolean) from public,anon,authenticated;
grant execute on function budget_internal.reserve_ai_usage(integer,integer,boolean) to authenticated;
create function public.budget_reserve_ai_usage(p_estimated_micro_usd integer,p_privacy_revision integer,p_include_finances boolean)
returns text language sql security invoker set search_path='' as $$
 select budget_internal.reserve_ai_usage(p_estimated_micro_usd,p_privacy_revision,p_include_finances);
$$;
revoke all on function public.budget_reserve_ai_usage(integer,integer,boolean) from public,anon,authenticated;
grant execute on function public.budget_reserve_ai_usage(integer,integer,boolean) to authenticated;
-- Block old preview endpoints before they can send paid requests.
revoke insert on public.budget_ai_quota from public,anon,authenticated;
