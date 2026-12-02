-- =====================================================================
-- CORO · PERFIL PERSONALIZABLE CON PRIVACIDAD POR DATO (incluye foto de perfil)
-- Cada dato del perfil tiene su propio nivel de visibilidad:
--   'me'      solo yo            (valor por defecto: todo es privado)
--   'friends' mis amistades
--   'some'    solo amistades específicas que yo elija
--   'all'     toda la comunidad CORO
-- Los datos se guardan en una tabla que SOLO su dueño puede leer.
-- Las demás personas los piden por la función get_profile_details(),
-- que filtra en el servidor y devuelve únicamente lo permitido.
-- Se puede ejecutar varias veces sin problema.
-- =====================================================================
create table if not exists public.profile_details (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  full_name  text check (full_name  is null or char_length(full_name)  <= 80),
  age        smallint check (age is null or age between 13 and 120),
  occupation text check (occupation is null or char_length(occupation) <= 80),
  city       text check (city       is null or char_length(city)       <= 80),
  pronouns   text check (pronouns   is null or char_length(pronouns)   <= 30),
  about      text check (about      is null or char_length(about)      <= 500),
  interests  text[] not null default '{}' check (cardinality(interests) <= 15),
  vis        jsonb  not null default '{}'::jsonb,
  allow      jsonb  not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Foto de perfil: pequeña (JPEG 192x192 reducido en el navegador, sin datos de ubicación de la cámara)
alter table public.profile_details add column if not exists avatar text;
alter table public.profile_details drop constraint if exists profile_details_avatar_chk;
alter table public.profile_details add constraint profile_details_avatar_chk
  check (avatar is null or (avatar like 'data:image/jpeg;base64,%' and char_length(avatar) <= 70000));

-- Limpia y valida lo que se guarda (niveles permitidos, etiquetas cortas, amistades reales)
create or replace function public.profile_details_clean() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  f text; lvl text; ids jsonb; cleaned jsonb; v jsonb := '{}'::jsonb; a jsonb := '{}'::jsonb; t text;
  tags text[] := '{}';
begin
  new.updated_at := now();
  foreach f in array array['avatar','full_name','age','occupation','city','pronouns','about','interests'] loop
    lvl := coalesce(new.vis->>f, 'me');
    if lvl not in ('me','friends','some','all') then lvl := 'me'; end if;
    v := v || jsonb_build_object(f, lvl);
    if lvl = 'some' then
      ids := coalesce(new.allow->f, '[]'::jsonb);
      select coalesce(jsonb_agg(x), '[]'::jsonb) into cleaned
        from (select distinct e as x from jsonb_array_elements_text(
                case when jsonb_typeof(ids) = 'array' then ids else '[]'::jsonb end) e
              where e ~ '^[0-9a-fA-F-]{36}$' and public.are_friends(new.user_id, e::uuid) limit 50) s;
      a := a || jsonb_build_object(f, cleaned);
    end if;
  end loop;
  new.vis := v; new.allow := a;
  foreach t in array coalesce(new.interests, '{}') loop
    t := btrim(regexp_replace(t, '\s+', ' ', 'g'));
    if char_length(t) between 1 and 24 and not (t = any(tags)) then tags := tags || t; end if;
  end loop;
  new.interests := tags[1:15];
  return new;
end $$;
drop trigger if exists profile_details_clean_trg on public.profile_details;
create trigger profile_details_clean_trg before insert or update on public.profile_details
  for each row execute function public.profile_details_clean();

alter table public.profile_details enable row level security;
drop policy if exists "pd_select" on public.profile_details;
drop policy if exists "pd_insert" on public.profile_details;
drop policy if exists "pd_update" on public.profile_details;
drop policy if exists "pd_delete" on public.profile_details;
-- Solo la propia persona ve y edita su fila (ni siquiera el equipo admin).
create policy "pd_select" on public.profile_details for select to authenticated using (user_id = auth.uid());
create policy "pd_insert" on public.profile_details for insert to authenticated with check (user_id = auth.uid());
create policy "pd_update" on public.profile_details for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "pd_delete" on public.profile_details for delete to authenticated using (user_id = auth.uid());

-- Lo que otra persona PUEDE ver de un perfil (filtrado en el servidor).
create or replace function public.get_profile_details(target uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  d public.profile_details; me uuid := auth.uid(); out jsonb := '{}'::jsonb;
  f text; lvl text; ok boolean; fr boolean; j jsonb;
begin
  if me is null or target is null then return '{}'::jsonb; end if;
  select * into d from public.profile_details where user_id = target;
  if not found then return '{}'::jsonb; end if;
  j := to_jsonb(d);
  fr := public.are_friends(me, target);
  foreach f in array array['avatar','full_name','age','occupation','city','pronouns','about','interests'] loop
    lvl := coalesce(d.vis->>f, 'me');
    ok := (me = target)
       or lvl = 'all'
       or (lvl = 'friends' and fr)
       or (lvl = 'some' and fr and coalesce(d.allow->f, '[]'::jsonb) ? me::text);
    if ok and j->f is not null and j->f <> 'null'::jsonb and j->f <> '[]'::jsonb and j->f <> '""'::jsonb then
      out := out || jsonb_build_object(f, j->f);
    end if;
  end loop;
  return out;
end $$;
revoke all on function public.get_profile_details(uuid) from public;
grant execute on function public.get_profile_details(uuid) to authenticated;
