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
