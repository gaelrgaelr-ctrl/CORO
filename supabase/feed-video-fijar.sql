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
