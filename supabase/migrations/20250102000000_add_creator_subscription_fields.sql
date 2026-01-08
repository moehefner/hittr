-- Add missing columns to creators table for subscription management
-- All columns use IF NOT EXISTS to be safe for existing databases

ALTER TABLE creators
ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
ADD COLUMN IF NOT EXISTS subscription_status text,
ADD COLUMN IF NOT EXISTS creator_since timestamptz,
ADD COLUMN IF NOT EXISTS has_active_subscription boolean DEFAULT false;

-- Note: users.stripe_customer_id already exists (used in createCreatorCheckout)
-- This migration only adds creator-specific fields

