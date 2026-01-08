-- Creator withdrawals table
CREATE TABLE IF NOT EXISTS creator_withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES creators(user_id) ON DELETE CASCADE,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  stripe_transfer_id text,
  status text NOT NULL CHECK (status IN ('pending', 'paid', 'failed')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_creator_withdrawals_creator_id
  ON creator_withdrawals (creator_id);

-- Stripe Connect fields on creators
ALTER TABLE creators
ADD COLUMN IF NOT EXISTS stripe_account_id text,
ADD COLUMN IF NOT EXISTS payouts_enabled boolean DEFAULT false;
