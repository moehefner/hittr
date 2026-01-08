-- Wallet deposits table
CREATE TABLE IF NOT EXISTS wallet_deposits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  stripe_payment_intent_id text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wallet_deposits_user_id
  ON wallet_deposits(user_id);

CREATE INDEX IF NOT EXISTS idx_wallet_deposits_stripe_payment_intent_id
  ON wallet_deposits(stripe_payment_intent_id);

-- Referrals table
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referred_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rewarded boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(referrer_id, referred_id)
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id
  ON referrals(referrer_id);

CREATE INDEX IF NOT EXISTS idx_referrals_referred_id
  ON referrals(referred_id);

-- Add referral_code to users table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS referral_code text UNIQUE;

-- Generate referral codes for existing users (if any)
-- This will be handled by application code for new users
