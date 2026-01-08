-- Create profile views table (safe, idempotent)
CREATE TABLE IF NOT EXISTS creator_profile_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES creators(user_id) ON DELETE CASCADE,
  viewer_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_creator_profile_views_creator
ON creator_profile_views (creator_id);
