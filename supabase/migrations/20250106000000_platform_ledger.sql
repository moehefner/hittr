CREATE TABLE IF NOT EXISTS platform_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parlay_unlock_id uuid NOT NULL REFERENCES parlay_unlocks(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  creator_id uuid REFERENCES creators(user_id),
  user_id uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_platform_ledger_created_at
  ON platform_ledger(created_at);

CREATE INDEX IF NOT EXISTS idx_platform_ledger_creator_id
  ON platform_ledger(creator_id);
