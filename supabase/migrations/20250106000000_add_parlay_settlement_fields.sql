-- === PARLAY SETTLEMENT FIELDS ===
-- This migration adds fields required for parlay settlement tracking

--- PARLAYS TABLE ---
ALTER TABLE public.parlays
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS is_win BOOLEAN,
ADD COLUMN IF NOT EXISTS settled_at TIMESTAMPTZ;

COMMENT ON COLUMN public.parlays.status IS
'pending | won | lost | void';

--- PARLAY_LEGS TABLE ---
ALTER TABLE public.parlay_legs
ADD COLUMN IF NOT EXISTS game_id TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS selection TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS outcome TEXT DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS settled_at TIMESTAMPTZ;

-- Update existing rows: set selection = description if selection is empty
UPDATE public.parlay_legs
SET selection = description
WHERE selection IS NULL OR selection = '';

-- Update existing rows: set game_id = '' if NULL
UPDATE public.parlay_legs
SET game_id = ''
WHERE game_id IS NULL;

COMMENT ON COLUMN public.parlay_legs.selection IS
'Normalized pick selection used for settlement';
COMMENT ON COLUMN public.parlay_legs.outcome IS
'pending | won | lost | void';

-- Create index for settlement queries
CREATE INDEX IF NOT EXISTS parlay_legs_game_id_idx
  ON public.parlay_legs (game_id);

CREATE INDEX IF NOT EXISTS parlays_status_idx
  ON public.parlays (status);

CREATE INDEX IF NOT EXISTS parlays_creator_status_idx
  ON public.parlays (creator_id, status);
