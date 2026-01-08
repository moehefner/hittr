-- Add missing subscription_started_at column to creators table
-- This column is required by the Stripe webhook handler for creator subscriptions
-- The subscription_ended_at column is also added for completeness (optional but recommended)
-- 
-- Note: stripe_subscription_id and subscription_status already exist from previous migration
-- This migration only adds the missing timestamp columns

ALTER TABLE creators
ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
ADD COLUMN IF NOT EXISTS subscription_ended_at timestamptz;
