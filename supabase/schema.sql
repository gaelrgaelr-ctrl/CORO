-- =====================================================
-- CORO — esquema de base de datos (Supabase / Postgres)
-- Pégalo completo en: SQL Editor → New query → Run
-- Es seguro volver a ejecutarlo.
-- =====================================================

-- ---------- PERFILES ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null default 'Usuario CORO',
  handle      text not null unique,
  country     text,
  region      text,
  lang        text not null default 'es',
  indigenous  text,
  bio         text not null default '',
  hue         int  not null default 200,
  visible     boolean not null default true,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Crea el perfil automáticamente cuando alguien se registra
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  nm text;
  base text;
  candidate text;
  tries int := 0;
begin
  nm := coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), 'Usuario CORO');
  base := regexp_replace(
            lower(translate(nm, 'áàäâãéèëêíìïîóòöôõúùüûñç', 'aaaaaeeeeiiiiooooouuuunc')),
            '[^a-z0-9]+', '.', 'g');
  base := trim(both '.' from base);
  if base = '' then base := 'usuario'; end if;
  candidate := base;
  while exists (select 1 from public.profiles where handle = candidate) and tries < 25 loop
    tries := tries + 1;
    candidate := base || '.' || (floor(random() * 900) + 100)::int;
  end loop;

  insert into public.profiles (id, name, handle, country, region, lang, indigenous, bio, hue)
  values (
    new.id, nm, candidate,
    new.raw_user_meta_data->>'country',
    new.raw_user_meta_data->>'region',
    coalesce(nullif(new.raw_user_meta_data->>'lang', ''), 'es'),
    new.raw_user_meta_data->>'indigenous',
    coalesce(new.raw_user_meta_data->>'bio', ''),
    abs(hashtext(nm)) % 360
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- SOLICITUDES Y AMISTADES ----------
-- Una amistad es una solicitud con status = 'accepted'.
create table if not exists public.friend_requests (
  id         uuid primary key default gen_random_uuid(),
  sender     uuid not null references public.profiles(id) on delete cascade,
  receiver   uuid not null references public.profiles(id) on delete cascade,
  status     text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  unique (sender, receiver),
  check (sender <> receiver)
);
create index if not exists friend_requests_receiver_idx on public.friend_requests (receiver);

-- ---------- MENSAJES ----------
create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  sender     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  receiver   uuid not null references public.profiles(id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 2000),
  image      text,
  lang       text not null default 'es',
  read       boolean not null default false,
  created_at timestamptz not null default now(),
  check (sender <> receiver)
);
create index if not exists messages_receiver_idx on public.messages (receiver, created_at desc);
create index if not exists messages_sender_idx on public.messages (sender, created_at desc);

-- ¿Son amigos? (función auxiliar para las reglas de seguridad)
create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.friend_requests
    where status = 'accepted'
      and ((sender = a and receiver = b) or (sender = b and receiver = a))
  );
$$;

-- ---------- SEGURIDAD (Row Level Security) ----------
alter table public.profiles        enable row level security;
alter table public.friend_requests enable row level security;
alter table public.messages        enable row level security;

-- Perfiles: ves los visibles, el tuyo y los de personas con las que tienes una solicitud
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated
  using (
    visible
    or id = auth.uid()
    or exists (
      select 1 from public.friend_requests r
      where (r.sender = auth.uid() and r.receiver = profiles.id)
         or (r.receiver = auth.uid() and r.sender = profiles.id)
    )
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Nadie puede cambiarse a sí mismo a administrador desde la página
revoke update on public.profiles from authenticated;
grant update (name, country, region, lang, indigenous, bio, hue, visible) on public.profiles to authenticated;

-- Solicitudes
drop policy if exists "fr_select" on public.friend_requests;
create policy "fr_select" on public.friend_requests for select to authenticated
  using (sender = auth.uid() or receiver = auth.uid());

drop policy if exists "fr_insert" on public.friend_requests;
create policy "fr_insert" on public.friend_requests for insert to authenticated
  with check (sender = auth.uid() and status = 'pending');

drop policy if exists "fr_accept" on public.friend_requests;
create policy "fr_accept" on public.friend_requests for update to authenticated
  using (receiver = auth.uid()) with check (receiver = auth.uid() and status = 'accepted');

drop policy if exists "fr_delete" on public.friend_requests;
create policy "fr_delete" on public.friend_requests for delete to authenticated
  using (sender = auth.uid() or receiver = auth.uid());

-- Mensajes: solo entre amigos
drop policy if exists "msg_select" on public.messages;
create policy "msg_select" on public.messages for select to authenticated
  using (sender = auth.uid() or receiver = auth.uid());

drop policy if exists "msg_insert" on public.messages;
create policy "msg_insert" on public.messages for insert to authenticated
  with check (sender = auth.uid() and public.are_friends(auth.uid(), receiver));

drop policy if exists "msg_mark_read" on public.messages;
create policy "msg_mark_read" on public.messages for update to authenticated
  using (receiver = auth.uid()) with check (receiver = auth.uid());

revoke update on public.messages from authenticated;
grant update (read) on public.messages to authenticated;

-- ---------- TIEMPO REAL ----------
do $$
begin
  begin alter publication supabase_realtime add table public.messages;        exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.friend_requests; exception when duplicate_object then null; end;
end $$;
alter table public.friend_requests replica identity full;
