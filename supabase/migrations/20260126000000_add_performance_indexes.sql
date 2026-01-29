-- Add performance indexes for production scaling
-- These indexes optimize queries identified in the production audit

-- Index on parlays.creator_id (used in win rate calculations and feed queries)
CREATE INDEX IF NOT EXISTS idx_parlays_creator_id ON public.parlays(creator_id);

-- Composite index on parlays (creator_id, status) for win rate queries
CREATE INDEX IF NOT EXISTS idx_parlays_creator_status ON public.parlays(creator_id, status);

-- Index on parlay_unlocks.user_id (used to fetch user's unlocks)
CREATE INDEX IF NOT EXISTS idx_parlay_unlocks_user_id ON public.parlay_unlocks(user_id);

-- Index on parlay_likes.user_id (used to fetch user's likes)
CREATE INDEX IF NOT EXISTS idx_parlay_likes_user_id ON public.parlay_likes(user_id);

-- Index on parlay_unlocks.parlay_id (used in unlock count queries)
CREATE INDEX IF NOT EXISTS idx_parlay_unlocks_parlay_id ON public.parlay_unlocks(parlay_id);
