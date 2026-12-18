-- Provision one address through the dashboard. Never expose it in the client bundle.
create schema money_log_private;
revoke all on schema money_log_private from public, anon, authenticated;

create table money_log_private.invitation (
  singleton boolean primary key default true check (singleton),
  email text not null check (email = lower(trim(email)) and email <> '')
);
revoke all on money_log_private.invitation from public, anon, authenticated;

create function money_log_private.enforce_owner() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from money_log_private.invitation where email = lower(new.email)
  ) then
    raise exception 'Registration disabled';
  end if;
  if new.email_confirmed_at is not null then
    insert into public.money_log_owner(user_id) values (new.id)
      on conflict (singleton) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function money_log_private.enforce_owner() from public, anon, authenticated;

create trigger money_log_owner_registration
after insert or update of email_confirmed_at, email on auth.users
for each row execute function money_log_private.enforce_owner();
