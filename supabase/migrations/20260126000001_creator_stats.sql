-- Create creator_stats table for precomputed win rate and statistics
-- This eliminates expensive live calculations on every feed load

CREATE TABLE IF NOT EXISTS public.creator_stats (
  creator_id uuid PRIMARY KEY REFERENCES public.creators(user_id) ON DELETE CASCADE,
  total_parlays integer NOT NULL DEFAULT 0,
  settled_parlays integer NOT NULL DEFAULT 0,
  wins integer NOT NULL DEFAULT 0,
  losses integer NOT NULL DEFAULT 0,
  pushes integer NOT NULL DEFAULT 0,
  win_rate numeric(5,2) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index is not needed as creator_id is the primary key

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_creator_stats_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_creator_stats_updated_at_trigger
  BEFORE UPDATE ON public.creator_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_creator_stats_updated_at();
