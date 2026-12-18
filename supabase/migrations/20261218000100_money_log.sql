-- The dashboard administrator assigns the only permitted Auth identity.
create table public.money_log_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);

create table public.money_log_months (
  month text primary key check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  revision integer not null default 1 check (revision > 0)
);

alter table public.money_log_owner enable row level security;
alter table public.money_log_months enable row level security;
revoke all on public.money_log_owner, public.money_log_months from public, anon, authenticated;
grant select on public.money_log_owner to authenticated;
grant select, insert, update (snapshot, revision) on public.money_log_months to authenticated;

create policy read_own_membership on public.money_log_owner
  for select to authenticated using (user_id = (select auth.uid()));

create policy owner_only on public.money_log_months
  for all to authenticated
  using (exists (select from public.money_log_owner where user_id = (select auth.uid())))
  with check (exists (select from public.money_log_owner where user_id = (select auth.uid())));
