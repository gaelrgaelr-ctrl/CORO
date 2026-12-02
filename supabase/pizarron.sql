-- =====================================================================
-- CORO · PIZARRÓN DE IDEAS (notas y dibujos de pixeles compartidos)
-- Se puede ejecutar varias veces sin problema.
-- =====================================================================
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
