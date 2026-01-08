-- === PARLAYS CORE ===
ALTER TABLE public.parlays
  ADD COLUMN IF NOT EXISTS creator_id uuid REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS sport text,
  ADD COLUMN IF NOT EXISTS risk_level text,
  ADD COLUMN IF NOT EXISTS locked boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS price_cents integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_odds_american integer,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- === PARLAY LEGS ===
ALTER TABLE public.parlay_legs
  ADD COLUMN IF NOT EXISTS parlay_id uuid REFERENCES public.parlays(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS odds integer;

CREATE INDEX IF NOT EXISTS parlay_legs_parlay_id_idx
  ON public.parlay_legs (parlay_id);
