-- ============================================
-- CREATOR ELIGIBILITY VIEW
-- ============================================
-- Server-enforced eligibility rules for posting paid parlays
-- ============================================

CREATE OR REPLACE VIEW creator_eligibility AS
SELECT
  u.id AS user_id,
  u.created_at,
  COUNT(p.id) FILTER (
    WHERE p.price_cents = 0
      AND p.status IN ('won', 'lost')
  ) AS settled_free_parlays,
  (u.created_at <= NOW() - INTERVAL '3 days') AS meets_account_age,
  (
    COUNT(p.id) FILTER (
      WHERE p.price_cents = 0
        AND p.status IN ('won', 'lost')
    ) >= 3
  ) AS meets_free_parlay_requirement,
  (
    u.created_at <= NOW() - INTERVAL '3 days'
    AND COUNT(p.id) FILTER (
      WHERE p.price_cents = 0
        AND p.status IN ('won', 'lost')
    ) >= 3
  ) AS can_post_paid
FROM users u
LEFT JOIN parlays p ON p.creator_id = u.id
GROUP BY u.id;

-- Grant read access
GRANT SELECT ON creator_eligibility TO authenticated;
