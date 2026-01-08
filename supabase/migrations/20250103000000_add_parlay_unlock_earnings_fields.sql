-- Add earnings tracking columns to parlay_unlocks table if they don't exist
-- This migration is safe to run multiple times

ALTER TABLE parlay_unlocks
ADD COLUMN IF NOT EXISTS creator_earnings_cents integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS platform_earnings_cents integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS stripe_payment_intent_id text;

-- Add balance and earnings columns to users and creators if they don't exist
ALTER TABLE users
ADD COLUMN IF NOT EXISTS balance_cents integer DEFAULT 0;

ALTER TABLE creators
ADD COLUMN IF NOT EXISTS earnings_cents integer DEFAULT 0;

