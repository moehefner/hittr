-- Migration: Auto-create users and wallets on auth.users insert
-- This guarantees every authenticated user has a corresponding row in public.users
-- and a wallet, regardless of signup method (email, OAuth, etc.)

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Insert user into public.users
  -- Extract username from metadata or generate one
  insert into public.users (id, username, created_at)
  values (
    new.id,
    upper(coalesce(
      new.raw_user_meta_data->>'username',
      'USER_' || substr(new.id::text, 1, 8)
    )),
    now()
  )
  on conflict (id) do nothing;

  -- Ensure wallet exists
  insert into public.wallets (user_id, balance_cents)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Drop existing trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create trigger to fire after user is inserted into auth.users
create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_auth_user();
