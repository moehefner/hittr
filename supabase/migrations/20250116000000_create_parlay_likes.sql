create table parlay_likes (
  id uuid primary key default gen_random_uuid(),
  parlay_id uuid not null references parlays(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (parlay_id, user_id)
);

alter table parlay_likes enable row level security;

create policy "parlay_likes_select_all"
on parlay_likes for select
using (true);

create policy "parlay_likes_insert_own"
on parlay_likes for insert
with check (auth.uid() = user_id);

create policy "parlay_likes_delete_own"
on parlay_likes for delete
using (auth.uid() = user_id);
