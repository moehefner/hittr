-- Add authoritative settlement fields to parlay_legs
ALTER TABLE parlay_legs
ADD COLUMN IF NOT EXISTS market_key TEXT NOT NULL DEFAULT 'h2h',
ADD COLUMN IF NOT EXISTS outcome_point NUMERIC NULL;

-- Index for settlement performance
CREATE INDEX IF NOT EXISTS idx_parlay_legs_market_key
ON parlay_legs (market_key);

CREATE INDEX IF NOT EXISTS idx_parlay_legs_game_id
ON parlay_legs (game_id);

-- Backfill legacy rows safely
UPDATE parlay_legs
SET market_key = 'h2h'
WHERE market_key IS NULL;
