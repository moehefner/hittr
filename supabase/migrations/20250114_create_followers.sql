-- ============================================
-- CREATE FOLLOWERS TABLE
-- ============================================
-- Table to track user-to-creator follow relationships
-- ============================================

CREATE TABLE IF NOT EXISTS public.followers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(follower_id, creator_id)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS followers_follower_id_idx ON public.followers(follower_id);
CREATE INDEX IF NOT EXISTS followers_creator_id_idx ON public.followers(creator_id);
CREATE INDEX IF NOT EXISTS followers_created_at_idx ON public.followers(created_at);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.followers ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Public SELECT: Anyone can see follower counts and relationships
CREATE POLICY "followers_select_public"
  ON public.followers
  FOR SELECT
  USING (true);

-- INSERT: Users can only follow as themselves
CREATE POLICY "followers_insert_own"
  ON public.followers
  FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

-- DELETE: Users can only unfollow as themselves
CREATE POLICY "followers_delete_own"
  ON public.followers
  FOR DELETE
  USING (auth.uid() = follower_id);
