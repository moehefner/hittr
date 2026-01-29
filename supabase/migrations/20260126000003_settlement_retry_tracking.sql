-- Add settlement_attempts column to parlays table for retry tracking
-- This prevents infinite retry loops for parlays that consistently fail to settle

ALTER TABLE public.parlays
ADD COLUMN IF NOT EXISTS settlement_attempts INTEGER NOT NULL DEFAULT 0;
