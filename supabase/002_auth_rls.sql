-- BarangayConnect — Step 2: auth, profiles, roles, RLS (run AFTER 001_schema.sql in SQL Editor)
-- Paste only SQL. Do not re-run blindly if you already customized policies; adjust as needed.

-- --- Profiles (1:1 with auth.users) ---
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text not null default 'resident'
    check (role in ('resident', 'official')),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'display_name',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    ),
    'resident'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();

-- --- Link rows to users ---
alter table public.reports
  add column if not exists created_by uuid references auth.users (id);

alter table public.permits
  add column if not exists user_id uuid references auth.users (id);

alter table public.notifications
  add column if not exists user_id uuid references auth.users (id);

-- New inserts get creator automatically when using the app (JWT present)
alter table public.reports
  alter column created_by set default auth.uid();

-- --- Helpers ---
create or replace function public.is_official()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'official'
  );
$$;

-- --- RPCs (bypass direct table updates blocked by RLS) ---
create or replace function public.increment_report_support(rid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.reports
  set support_count = support_count + 1
  where id = rid;
end;
$$;

create or replace function public.vote_poll_option(poll_id uuid, option_key text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  cur jsonb;
  elem jsonb;
  out jsonb := '[]'::jsonb;
begin
  select options into cur from public.polls where id = poll_id for update;
  if cur is null then
    raise exception 'poll not found';
  end if;
  for elem in select arr.elem from jsonb_array_elements(cur) as arr(elem)
  loop
    if elem->>'id' = option_key then
      out := out || jsonb_build_array(
        jsonb_set(
          elem,
          '{votes}',
          to_jsonb(coalesce((elem->>'votes')::int, 0) + 1)
        )
      );
    else
      out := out || jsonb_build_array(elem);
    end if;
  end loop;
  update public.polls set options = out where id = poll_id;
end;
$$;

create or replace function public.increment_announcement_reaction(aid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.announcements
  set reactions = reactions + 1
  where id = aid;
end;
$$;

grant execute on function public.increment_report_support(uuid) to authenticated;
grant execute on function public.vote_poll_option(uuid, text) to authenticated;
grant execute on function public.increment_announcement_reaction(uuid) to authenticated;

-- --- Notification triggers (avoid insecure client inserts for these events) ---
create or replace function public.tr_notify_new_report()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (message, read, user_id)
  values ('New report submitted: ' || new.title, false, null);
  return new;
end;
$$;

drop trigger if exists tr_notify_new_report on public.reports;
create trigger tr_notify_new_report
  after insert on public.reports
  for each row
  execute procedure public.tr_notify_new_report();

create or replace function public.tr_notify_report_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and old.status is distinct from new.status then
    insert into public.notifications (message, read, user_id)
    values (
      new.title || ' → ' || replace(new.status::text, '_', ' '),
      false,
      null
    );
  end if;
  return new;
end;
$$;

drop trigger if exists tr_notify_report_status on public.reports;
create trigger tr_notify_report_status
  after update on public.reports
  for each row
  execute procedure public.tr_notify_report_status();

create or replace function public.tr_notify_new_permit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (message, read, user_id)
  values ('Permit application received: ' || new.type::text, false, null);
  return new;
end;
$$;

drop trigger if exists tr_notify_new_permit on public.permits;
create trigger tr_notify_new_permit
  after insert on public.permits
  for each row
  execute procedure public.tr_notify_new_permit();

-- --- Drop demo policies from 001 ---
drop policy if exists "demo_reports_all" on public.reports;
drop policy if exists "demo_permits_all" on public.permits;
drop policy if exists "demo_announcements_all" on public.announcements;
drop policy if exists "demo_polls_all" on public.polls;
drop policy if exists "demo_notifications_all" on public.notifications;
drop policy if exists "demo_heat_zones_all" on public.heat_zones;

drop policy if exists "profiles_select" on public.profiles;
drop policy if exists "profiles_update_self" on public.profiles;

-- --- heat_zones: public read ---
create policy "heat_zones_read_all"
  on public.heat_zones for select
  using (true);

-- --- profiles ---
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- --- reports ---
create policy "reports_read_all"
  on public.reports for select
  using (true);

create policy "reports_insert_authenticated"
  on public.reports for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "reports_update_officials"
  on public.reports for update
  to authenticated
  using (public.is_official())
  with check (public.is_official());

-- --- permits ---
create policy "permits_select"
  on public.permits for select
  to authenticated
  using (
    public.is_official()
    or user_id = auth.uid()
  );

create policy "permits_insert_own"
  on public.permits for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "permits_update_officials"
  on public.permits for update
  to authenticated
  using (public.is_official())
  with check (public.is_official());

-- --- announcements ---
create policy "announcements_read_all"
  on public.announcements for select
  using (true);

--updates only through increment_announcement_reaction RPC

-- --- polls ---
create policy "polls_read_all"
  on public.polls for select
  using (true);

-- --- notifications (broadcast rows have user_id null; visible to everyone) ---
create policy "notifications_read"
  on public.notifications for select
  using (
    user_id is null
    or (auth.uid() is not null and user_id = auth.uid())
  );

create policy "notifications_insert_authenticated"
  on public.notifications for insert
  to authenticated
  with check (true);

create policy "notifications_update_authenticated"
  on public.notifications for update
  to authenticated
  using (true)
  with check (true);

-- --- Make seed permits visible only to officials (optional cleanup) ---
-- Existing seed rows often have user_id null. Officials can see them; residents cannot.
-- No extra SQL required if you rely on permits_select policy above.

-- --- Promote your first hall admin (replace email) ---
-- update public.profiles
-- set role = 'official'
-- where id = (select id from auth.users where email = 'you@example.com' limit 1);
