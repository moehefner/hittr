-- ============================================
-- CREATOR WITHDRAWALS TABLE
-- ============================================

create table if not exists creator_withdrawals (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  stripe_transfer_id text,
  status text not null check (status in ('pending', 'paid', 'failed')),
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table creator_withdrawals enable row level security;

-- Policies
create policy "creator_select_own_withdrawals"
on creator_withdrawals
for select
using (auth.uid() = creator_id);

-- Indexes for performance
create index if not exists idx_creator_withdrawals_creator_id on creator_withdrawals(creator_id);
create index if not exists idx_creator_withdrawals_created_at on creator_withdrawals(created_at);
create index if not exists idx_creator_withdrawals_stripe_transfer_id on creator_withdrawals(stripe_transfer_id);
