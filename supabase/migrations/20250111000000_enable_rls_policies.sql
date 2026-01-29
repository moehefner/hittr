-- ============================================
-- RLS MIGRATION: Enable Row Level Security
-- ============================================
-- This migration enables RLS on all user-owned tables
-- to ensure users can only access their own data.
--
-- IMPORTANT NOTES:
-- - Service role key automatically bypasses RLS (no policies needed)
-- - Webhooks and settlement MUST use service role key
-- - User-facing queries use anon key + user session (RLS applies)
-- ============================================

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE parlay_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE parlays ENABLE ROW LEVEL SECURITY;
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_profile_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_ledger ENABLE ROW LEVEL SECURITY;

-- ============================================
-- USERS TABLE
-- ============================================

-- Users can only select their own row
CREATE POLICY "users_select_own"
  ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Public read for user profiles (users can view other users' profiles by username)
-- Note: Multiple SELECT policies are OR'd together, so authenticated users can see all user rows
CREATE POLICY "users_select_public"
  ON users
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Users can update their own row
CREATE POLICY "users_update_own"
  ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================
-- WALLET_DEPOSITS TABLE
-- ============================================

-- Users can only select their own deposits
CREATE POLICY "wallet_deposits_select_own"
  ON wallet_deposits
  FOR SELECT
  USING (auth.uid() = user_id);

-- Note: Inserts are done via webhooks (service role) or system operations
-- No insert policy needed - service role bypasses RLS

-- ============================================
-- PARLAY_UNLOCKS TABLE
-- ============================================

-- Users can select their own unlocks (where they are the user)
CREATE POLICY "parlay_unlocks_select_own"
  ON parlay_unlocks
  FOR SELECT
  USING (auth.uid() = user_id);

-- Creators can select unlocks of their parlays (for earnings tracking)
-- This allows creators to see unlocks of their parlays without joining
CREATE POLICY "parlay_unlocks_select_creator_earnings"
  ON parlay_unlocks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM parlays
      WHERE parlays.id = parlay_unlocks.parlay_id
        AND parlays.creator_id = auth.uid()
    )
  );

-- Users can insert their own unlocks
CREATE POLICY "parlay_unlocks_insert_own"
  ON parlay_unlocks
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Note: Webhook inserts use service role (bypasses RLS)

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================

-- Users can only select their own notifications
CREATE POLICY "notifications_select_own"
  ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "notifications_update_own"
  ON notifications
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Note: Inserts are done via system operations (service role)
-- No insert policy needed - service role bypasses RLS

-- ============================================
-- REFERRALS TABLE
-- ============================================

-- Users can select referrals where they are the referrer OR the referred
CREATE POLICY "referrals_select_own"
  ON referrals
  FOR SELECT
  USING (auth.uid() = referrer_id OR auth.uid() = referred_id);

-- Note: Inserts/updates are done via system operations (service role)
-- No insert/update policies needed - service role bypasses RLS

-- ============================================
-- PARLAYS TABLE
-- ============================================

-- Public read for feed (anyone authenticated can see all parlays)
CREATE POLICY "parlays_select_all"
  ON parlays
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Creators can insert their own parlays
CREATE POLICY "parlays_insert_own"
  ON parlays
  FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Creators can update their own parlays
CREATE POLICY "parlays_update_own"
  ON parlays
  FOR UPDATE
  USING (auth.uid() = creator_id)
  WITH CHECK (auth.uid() = creator_id);

-- Note: Settlement updates use service role (bypasses RLS)

-- ============================================
-- CREATORS TABLE
-- ============================================

-- Creators can only select their own row
CREATE POLICY "creators_select_own"
  ON creators
  FOR SELECT
  USING (auth.uid() = user_id);

-- Public read for creator profiles (users can see creator info when viewing profiles)
CREATE POLICY "creators_select_public"
  ON creators
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Note: Inserts/updates are done via webhooks/system operations (service role)
-- No insert/update policies needed - service role bypasses RLS

-- ============================================
-- CREATOR_WITHDRAWALS TABLE
-- ============================================

-- Creators can only select their own withdrawals
CREATE POLICY "creator_withdrawals_select_own"
  ON creator_withdrawals
  FOR SELECT
  USING (auth.uid() = creator_id);

-- Note: Inserts are done via withdrawal operations (service role)
-- No insert policy needed - service role bypasses RLS

-- ============================================
-- CREATOR_PROFILE_VIEWS TABLE
-- ============================================

-- Public insert (anyone authenticated can view a creator profile)
CREATE POLICY "creator_profile_views_insert_public"
  ON creator_profile_views
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Creators can select views of their own profile
CREATE POLICY "creator_profile_views_select_own"
  ON creator_profile_views
  FOR SELECT
  USING (auth.uid() = creator_id);

-- ============================================
-- PLATFORM_LEDGER TABLE
-- ============================================

-- System/admin only - no user access policies
-- Service role bypasses RLS automatically

-- ============================================
-- MIGRATION COMPLETE
-- ============================================
-- 
-- IMPORTANT REMINDERS:
-- 
-- 1. Service role key automatically bypasses RLS
--    - Webhooks MUST use service role key
--    - Settlement MUST use service role key
--    - Creator earnings updates MUST use service role key
--    - System operations MUST use service role key
--
-- 2. User-facing queries use anon key + user session
--    - RLS policies apply automatically
--    - Users can only see their own data
--    - Public reads work (feed, profiles)
--
-- 3. Test after migration:
--    - User login and account page
--    - Feed (should show all parlays)
--    - Wallet (should show only user's transactions)
--    - Creator dashboard (should show creator's data)
--    - Webhooks (need service role)
--    - Settlement (needs service role)
--
-- ============================================
