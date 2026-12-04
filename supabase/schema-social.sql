-- =====================================================================
--  CORO · SEGUNDA PARTE: publicaciones, comentarios, likes,
--  Pensamientos y comunidades compartidos entre todas las personas.
--  Pégalo completo en  Supabase → SQL Editor → New query → Run.
--  Se puede ejecutar más de una vez sin problema.
-- =====================================================================

-- ---------- AYUDA: ¿esta persona es admin? ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- ---------- PUBLICACIONES ----------
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  author      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  place       text,
  body        text not null default '' check (char_length(body) <= 500),
  images      text[] not null default '{}' check (cardinality(images) <= 4),
  lang        text not null default 'es',
  community   text,
  created_at  timestamptz not null default now(),
  check (body <> '' or cardinality(images) > 0)
);
create index if not exists posts_created_idx on public.posts (created_at desc);

create table if not exists public.post_likes (
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts(id) on delete cascade,
  parent      uuid references public.comments(id) on delete cascade,
  author      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  body        text not null check (char_length(body) between 1 and 300),
  lang        text not null default 'es',
  created_at  timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create table if not exists public.comment_likes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  primary key (comment_id, user_id)
);

-- ---------- PENSAMIENTOS ----------
create table if not exists public.thoughts (
  id          uuid primary key default gen_random_uuid(),
  author      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  body        text not null check (char_length(body) between 1 and 140),
  lang        text not null default 'es',
  cc          text,
  lat         double precision,
  lon         double precision,
  created_at  timestamptz not null default now()
);
create index if not exists thoughts_created_idx on public.thoughts (created_at desc);

create table if not exists public.thought_likes (
  thought_id uuid not null references public.thoughts(id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  primary key (thought_id, user_id)
);

-- ---------- COMUNIDADES ----------
create table if not exists public.communities (
  id          text primary key default ('com-' || substr(md5(random()::text || clock_timestamp()::text), 1, 10)),
  name        text not null check (char_length(name) between 3 and 40),
  description text not null check (char_length(description) between 10 and 160),
  region      text not null default 'América',
  category    text not null default 'Cultura',
  lang        text not null default 'es',
  owner       uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now()
);
create unique index if not exists communities_name_uq on public.communities (lower(name));

-- community_id es texto: sirve para las comunidades base (ids fijos) y para las creadas aquí
create table if not exists public.community_members (
  community_id text not null,
  user_id      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (community_id, user_id)
);

-- ---------- NOMBRE Y LUGAR SIEMPRE DEL PERFIL REAL (nadie puede falsificarlos) ----------
create or replace function public.stamp_author()
returns trigger language plpgsql security definer set search_path = public as $$
declare p record;
begin
  new.author := auth.uid();
  select name, country into p from public.profiles where id = auth.uid();
  new.author_name := coalesce(p.name, 'Usuario CORO');
  if tg_table_name = 'posts' then
    new.place := coalesce(p.country, 'Comunidad global');
  end if;
  return new;
end $$;

drop trigger if exists posts_stamp    on public.posts;
drop trigger if exists comments_stamp on public.comments;
drop trigger if exists thoughts_stamp on public.thoughts;
create trigger posts_stamp    before insert on public.posts    for each row execute function public.stamp_author();
create trigger comments_stamp before insert on public.comments for each row execute function public.stamp_author();
create trigger thoughts_stamp before insert on public.thoughts for each row execute function public.stamp_author();

-- ---------- SEGURIDAD (RLS) ----------
alter table public.posts             enable row level security;
alter table public.post_likes        enable row level security;
alter table public.comments          enable row level security;
alter table public.comment_likes     enable row level security;
alter table public.thoughts          enable row level security;
alter table public.thought_likes     enable row level security;
alter table public.communities       enable row level security;
alter table public.community_members enable row level security;

-- publicaciones: las ve cualquier persona con sesión; solo la autora (o admin) borra
drop policy if exists "posts_select" on public.posts;
drop policy if exists "posts_insert" on public.posts;
drop policy if exists "posts_delete" on public.posts;
create policy "posts_select" on public.posts for select to authenticated using (true);
create policy "posts_insert" on public.posts for insert to authenticated with check (author = auth.uid());
create policy "posts_delete" on public.posts for delete to authenticated using (author = auth.uid() or public.is_admin());

drop policy if exists "pl_select" on public.post_likes;
drop policy if exists "pl_insert" on public.post_likes;
drop policy if exists "pl_delete" on public.post_likes;
create policy "pl_select" on public.post_likes for select to authenticated using (true);
create policy "pl_insert" on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "pl_delete" on public.post_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "cm_select" on public.comments;
drop policy if exists "cm_insert" on public.comments;
drop policy if exists "cm_delete" on public.comments;
create policy "cm_select" on public.comments for select to authenticated using (true);
create policy "cm_insert" on public.comments for insert to authenticated with check (author = auth.uid());
create policy "cm_delete" on public.comments for delete to authenticated using (author = auth.uid() or public.is_admin());

drop policy if exists "cl_select" on public.comment_likes;
drop policy if exists "cl_insert" on public.comment_likes;
drop policy if exists "cl_delete" on public.comment_likes;
create policy "cl_select" on public.comment_likes for select to authenticated using (true);
create policy "cl_insert" on public.comment_likes for insert to authenticated with check (user_id = auth.uid());
create policy "cl_delete" on public.comment_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "th_select" on public.thoughts;
drop policy if exists "th_insert" on public.thoughts;
drop policy if exists "th_delete" on public.thoughts;
create policy "th_select" on public.thoughts for select to authenticated using (true);
create policy "th_insert" on public.thoughts for insert to authenticated with check (author = auth.uid());
create policy "th_delete" on public.thoughts for delete to authenticated using (author = auth.uid() or public.is_admin());

drop policy if exists "tl_select" on public.thought_likes;
drop policy if exists "tl_insert" on public.thought_likes;
drop policy if exists "tl_delete" on public.thought_likes;
create policy "tl_select" on public.thought_likes for select to authenticated using (true);
create policy "tl_insert" on public.thought_likes for insert to authenticated with check (user_id = auth.uid());
create policy "tl_delete" on public.thought_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "co_select" on public.communities;
drop policy if exists "co_insert" on public.communities;
drop policy if exists "co_delete" on public.communities;
create policy "co_select" on public.communities for select to authenticated using (true);
create policy "co_insert" on public.communities for insert to authenticated with check (owner = auth.uid());
create policy "co_delete" on public.communities for delete to authenticated using (owner = auth.uid() or public.is_admin());

drop policy if exists "cmem_select" on public.community_members;
drop policy if exists "cmem_insert" on public.community_members;
drop policy if exists "cmem_delete" on public.community_members;
create policy "cmem_select" on public.community_members for select to authenticated using (true);
create policy "cmem_insert" on public.community_members for insert to authenticated with check (user_id = auth.uid());
create policy "cmem_delete" on public.community_members for delete to authenticated using (user_id = auth.uid());

-- ---------- IMÁGENES DE PUBLICACIONES (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 3145728, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 3145728;

drop policy if exists "post_images_read"   on storage.objects;
drop policy if exists "post_images_insert" on storage.objects;
drop policy if exists "post_images_delete" on storage.objects;
create policy "post_images_read" on storage.objects for select using (bucket_id = 'post-images');
create policy "post_images_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "post_images_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- TIEMPO REAL ----------
do $$
begin
  begin alter publication supabase_realtime add table public.posts;     exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.comments;  exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.thoughts;  exception when duplicate_object then null; end;
end $$;

-- =====================================================================
--  APRENDEMOS: temas (solo admin publica) + opiniones de la comunidad
-- =====================================================================
create table if not exists public.lessons (
  id          uuid primary key default gen_random_uuid(),
  author      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  title       text not null check (char_length(title) between 5 and 140),
  category    text not null default 'Sociedad',
  kind        text not null default 'reportaje' check (kind in ('reportaje','video','imagen','reflexion')),
  summary     text not null default '' check (char_length(summary) <= 240),
  body        text not null default '' check (char_length(body) <= 20000),
  image       text,
  video       text,
  created_at  timestamptz not null default now()
);
create index if not exists lessons_created_idx on public.lessons (created_at desc);

-- lesson_id es texto: sirve para los temas base (ids fijos) y para los creados aquí
create table if not exists public.lesson_comments (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   text not null,
  author      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  body        text not null check (char_length(body) between 1 and 500),
  created_at  timestamptz not null default now()
);
create index if not exists lesson_comments_idx on public.lesson_comments (lesson_id, created_at);

drop trigger if exists lessons_stamp        on public.lessons;
drop trigger if exists lesson_comments_stamp on public.lesson_comments;
create trigger lessons_stamp         before insert on public.lessons         for each row execute function public.stamp_author();
create trigger lesson_comments_stamp before insert on public.lesson_comments for each row execute function public.stamp_author();

alter table public.lessons         enable row level security;
alter table public.lesson_comments enable row level security;

drop policy if exists "ls_select" on public.lessons;
drop policy if exists "ls_insert" on public.lessons;
drop policy if exists "ls_update" on public.lessons;
drop policy if exists "ls_delete" on public.lessons;
create policy "ls_select" on public.lessons for select to authenticated using (true);
create policy "ls_insert" on public.lessons for insert to authenticated with check (public.is_admin());
create policy "ls_update" on public.lessons for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "ls_delete" on public.lessons for delete to authenticated using (public.is_admin());

drop policy if exists "lc_select" on public.lesson_comments;
drop policy if exists "lc_insert" on public.lesson_comments;
drop policy if exists "lc_delete" on public.lesson_comments;
create policy "lc_select" on public.lesson_comments for select to authenticated using (true);
create policy "lc_insert" on public.lesson_comments for insert to authenticated with check (author = auth.uid());
create policy "lc_delete" on public.lesson_comments for delete to authenticated using (author = auth.uid() or public.is_admin());

do $$
begin
  begin alter publication supabase_realtime add table public.lessons;         exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.lesson_comments; exception when duplicate_object then null; end;
end $$;

-- =====================================================================
--  MODERACIÓN: reportes de contenido (los ve y resuelve solo el admin)
-- =====================================================================
create table if not exists public.reports (
  id                 uuid primary key default gen_random_uuid(),
  author             uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name        text,
  target_type        text not null check (target_type in ('post','comment','thought','lesson_comment')),
  target_id          text not null,
  reason             text not null check (char_length(reason) between 2 and 60),
  details            text not null default '' check (char_length(details) <= 300),
  excerpt            text not null default '' check (char_length(excerpt) <= 300),
  target_author_name text,
  status             text not null default 'open' check (status in ('open','resolved')),
  resolution         text,
  created_at         timestamptz not null default now(),
  unique (author, target_type, target_id)
);
create index if not exists reports_status_idx on public.reports (status, created_at desc);

drop trigger if exists reports_stamp on public.reports;
create trigger reports_stamp before insert on public.reports for each row execute function public.stamp_author();

alter table public.reports enable row level security;

drop policy if exists "rp_select" on public.reports;
drop policy if exists "rp_insert" on public.reports;
drop policy if exists "rp_update" on public.reports;
drop policy if exists "rp_delete" on public.reports;
create policy "rp_select" on public.reports for select to authenticated using (author = auth.uid() or public.is_admin());
create policy "rp_insert" on public.reports for insert to authenticated with check (author = auth.uid() and status = 'open');
create policy "rp_update" on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "rp_delete" on public.reports for delete to authenticated using (public.is_admin());

-- =====================================================================
--  VIDEOS PROPIOS DE APRENDEMOS (Storage, solo admin sube)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-videos', 'lesson-videos', true, 52428800, array['video/mp4','video/webm'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['video/mp4','video/webm'];

drop policy if exists "lesson_videos_read"   on storage.objects;
drop policy if exists "lesson_videos_insert" on storage.objects;
drop policy if exists "lesson_videos_delete" on storage.objects;
create policy "lesson_videos_read" on storage.objects for select using (bucket_id = 'lesson-videos');
create policy "lesson_videos_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'lesson-videos' and public.is_admin() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "lesson_videos_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-videos' and public.is_admin());

-- =====================================================================
--  AVISOS EN TIEMPO REAL (likes y reportes)
-- =====================================================================
do $$
begin
  begin alter publication supabase_realtime add table public.post_likes;    exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.thought_likes; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.reports;       exception when duplicate_object then null; end;
end $$;




-- ============================================================
-- TRADUCCIÓN CON IA (náhuatl / maya): caché y límite diario
-- Solo la usa la función "translate" (con clave de servicio).
-- Con RLS activado y sin políticas, nadie más puede leerlas.
-- ============================================================
create table if not exists public.translations_cache (
  hash       text primary key,
  from_lang  text not null,
  to_lang    text not null,
  src        text not null,
  result     text not null,
  created_at timestamptz not null default now()
);
alter table public.translations_cache enable row level security;

create table if not exists public.ai_usage (
  user_id uuid not null,
  day     date not null,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;


-- ============================================================
-- APP: lluvia de ideas, programa CORO Conecta (equipos),
--      chat de apoyo (límite diario) y borrar mi cuenta
-- Pégalo en Supabase → SQL Editor → Run. Se puede repetir sin problema.
-- ============================================================

-- ---------- LLUVIA DE IDEAS ----------
create table if not exists public.ideas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  role        text not null default 'usuario' check (role in ('usuario','equipo')),
  category    text not null default 'otra',
  title       text not null check (char_length(title) between 3 and 80),
  body        text not null check (char_length(body) between 5 and 600),
  status      text not null default 'nueva' check (status in ('nueva','en revision','planeada','hecha')),
  created_at  timestamptz not null default now()
);
alter table public.ideas enable row level security;
drop policy if exists "ideas_select" on public.ideas;
drop policy if exists "ideas_insert" on public.ideas;
drop policy if exists "ideas_update" on public.ideas;
drop policy if exists "ideas_delete" on public.ideas;
create policy "ideas_select" on public.ideas for select to authenticated using (true);
create policy "ideas_insert" on public.ideas for insert to authenticated with check (user_id = auth.uid());
create policy "ideas_update" on public.ideas for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "ideas_delete" on public.ideas for delete to authenticated using (user_id = auth.uid() or public.is_admin());

create table if not exists public.idea_votes (
  idea_id uuid not null references public.ideas(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  primary key (idea_id, user_id)
);
alter table public.idea_votes enable row level security;
drop policy if exists "iv_select" on public.idea_votes;
drop policy if exists "iv_insert" on public.idea_votes;
drop policy if exists "iv_delete" on public.idea_votes;
create policy "iv_select" on public.idea_votes for select to authenticated using (true);
create policy "iv_insert" on public.idea_votes for insert to authenticated with check (user_id = auth.uid());
create policy "iv_delete" on public.idea_votes for delete to authenticated using (user_id = auth.uid());

-- ---------- CORO CONECTA: solicitudes y donaciones de equipos ----------
-- Contiene datos personales: solo la persona que lo envía y el admin pueden verlo.
create table if not exists public.equipment_requests (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind       text not null check (kind in ('solicitud','donacion')),
  item       text not null check (char_length(item) <= 60),
  quantity   int  not null default 1 check (quantity between 1 and 50),
  detail     text check (char_length(detail) <= 600),
  place      text check (char_length(place) <= 120),
  contact    text not null check (char_length(contact) between 5 and 120),
  consent    boolean not null default false check (consent),
  status     text not null default 'nuevo' check (status in ('nuevo','en revision','aprobado','entregado','rechazado')),
  created_at timestamptz not null default now()
);
alter table public.equipment_requests enable row level security;
drop policy if exists "eq_select" on public.equipment_requests;
drop policy if exists "eq_insert" on public.equipment_requests;
drop policy if exists "eq_update" on public.equipment_requests;
drop policy if exists "eq_delete" on public.equipment_requests;
create policy "eq_select" on public.equipment_requests for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "eq_insert" on public.equipment_requests for insert to authenticated with check (user_id = auth.uid());
create policy "eq_update" on public.equipment_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "eq_delete" on public.equipment_requests for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- Números públicos (sin datos personales) para el contador de la página
create or replace function public.equipment_stats()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'solicitudes', (select count(*) from public.equipment_requests where kind = 'solicitud'),
    'donaciones',  (select count(*) from public.equipment_requests where kind = 'donacion'),
    'entregados',  (select count(*) from public.equipment_requests where status = 'entregado')
  );
$$;
revoke all on function public.equipment_stats() from public;
grant execute on function public.equipment_stats() to authenticated;

-- ---------- CHAT DE APOYO: límite diario por persona (no se guarda el contenido) ----------
create table if not exists public.chat_usage (
  user_id uuid not null,
  day     date not null,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.chat_usage enable row level security;

-- ---------- BORRAR MI CUENTA Y TODOS MIS DATOS ----------
-- Al borrar el usuario se borran en cascada su perfil, mensajes, publicaciones, ideas y solicitudes.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'inicia sesión'; end if;
  delete from public.chat_usage where user_id = auth.uid();
  delete from public.ai_usage   where user_id = auth.uid();
  delete from auth.users        where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- PIZARRÓN DE IDEAS ----------
create table if not exists public.board_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text,
  kind        text not null check (kind in ('note','draw')),
  body        text check (body is null or char_length(body) <= 400),
  pix         text check (pix is null or pix ~ '^[0-9a-f]{1024}$'),
  color       text not null default 'amarillo',
  x           integer not null default 40 check (x between 0 and 3000),
  y           integer not null default 40 check (y between 0 and 2000),
  created_at  timestamptz not null default now(),
  constraint board_kind_ok check (
    (kind = 'note' and body is not null and char_length(btrim(body)) >= 1)
    or (kind = 'draw' and pix is not null)
  )
);
create index if not exists board_items_created_idx on public.board_items (created_at desc);

alter table public.board_items enable row level security;
drop policy if exists "board_select" on public.board_items;
drop policy if exists "board_insert" on public.board_items;
drop policy if exists "board_update" on public.board_items;
drop policy if exists "board_delete" on public.board_items;
create policy "board_select" on public.board_items for select to authenticated using (true);
create policy "board_insert" on public.board_items for insert to authenticated with check (user_id = auth.uid());
create policy "board_update" on public.board_items for update to authenticated
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "board_delete" on public.board_items for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Freno contra abuso: máximo 60 tarjetas por persona (el equipo admin no tiene límite).
create or replace function public.board_limit() returns trigger
language plpgsql as $$
begin
  if not public.is_admin()
     and (select count(*) from public.board_items where user_id = new.user_id) >= 60 then
    raise exception 'Llegaste al máximo de 60 tarjetas. Borra alguna para poner otra.';
  end if;
  return new;
end;
$$;
drop trigger if exists board_limit_trg on public.board_items;
create trigger board_limit_trg before insert on public.board_items
  for each row execute function public.board_limit();

-- ---------- PERFIL PERSONALIZABLE CON PRIVACIDAD POR DATO (con foto) ----------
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

-- ---------- VIDEOS EN EL FEED Y PUBLICACIONES FIJADAS ----------
-- ============================================================
-- CORO · VIDEOS EN EL FEED Y PUBLICACIONES FIJADAS
-- Pégalo en Supabase → SQL Editor → New query → Run.
-- Se puede correr varias veces sin problema.
-- ============================================================

-- Columnas nuevas en las publicaciones
alter table public.posts add column if not exists video     text;
alter table public.posts add column if not exists pinned    boolean not null default false;
alter table public.posts add column if not exists pinned_at timestamptz;

alter table public.posts drop constraint if exists posts_video_chk;
alter table public.posts add constraint posts_video_chk check (video is null or video ~ '^https://');

-- Una publicación ahora puede tener solo video (sin texto ni imágenes)
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.posts'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%cardinality(images) > 0%'
      and pg_get_constraintdef(oid) not ilike '%video%'
  loop
    execute format('alter table public.posts drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.posts drop constraint if exists posts_content_chk;
alter table public.posts add constraint posts_content_chk check (body <> '' or cardinality(images) > 0 or video is not null);

create index if not exists posts_pinned_idx on public.posts (pinned, created_at desc);

-- Solo la administración puede fijar: nadie más puede marcar una publicación como fijada
create or replace function public.posts_guard_pin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if not public.is_admin() then new.pinned := false; new.pinned_at := null; end if;
  else
    if not public.is_admin() then new.pinned := old.pinned; new.pinned_at := old.pinned_at; end if;
  end if;
  return new;
end $$;
drop trigger if exists posts_guard_pin on public.posts;
create trigger posts_guard_pin before insert or update on public.posts
  for each row execute function public.posts_guard_pin();

create or replace function public.set_post_pinned(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo la administración puede fijar publicaciones'; end if;
  if p_on and (select count(*) from public.posts where pinned and id <> p_id) >= 3 then
    raise exception 'Ya hay 3 publicaciones fijadas. Quita una primero.';
  end if;
  update public.posts set pinned = p_on, pinned_at = case when p_on then now() else null end where id = p_id;
end $$;
revoke all on function public.set_post_pinned(uuid, boolean) from public;
grant execute on function public.set_post_pinned(uuid, boolean) to authenticated;

-- Videos de publicaciones (Storage): MP4, WebM o MOV, hasta 25 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-videos', 'post-videos', true, 26214400, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = 26214400,
  allowed_mime_types = array['video/mp4','video/webm','video/quicktime'];

drop policy if exists "post_videos_read"   on storage.objects;
drop policy if exists "post_videos_insert" on storage.objects;
drop policy if exists "post_videos_delete" on storage.objects;
create policy "post_videos_read" on storage.objects for select using (bucket_id = 'post-videos');
create policy "post_videos_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "post_videos_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'post-videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
