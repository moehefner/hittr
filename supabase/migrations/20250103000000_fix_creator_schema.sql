-- Add missing creator subscription lifecycle fields
ALTER TABLE public.creators
ADD COLUMN IF NOT EXISTS subscription_id text,
ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'inactive',
ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
ADD COLUMN IF NOT EXISTS stripe_customer_id text;

-- Backfill existing creators
UPDATE public.creators
SET subscription_status = 'active'
WHERE has_active_subscription = true;

-- Ensure user_id is unique
CREATE UNIQUE INDEX IF NOT EXISTS creators_user_id_unique
ON public.creators (user_id);
