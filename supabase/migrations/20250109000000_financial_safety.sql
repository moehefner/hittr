-- Prevent negative user balances
ALTER TABLE users
ADD CONSTRAINT IF NOT EXISTS users_balance_non_negative
CHECK (balance_cents >= 0);

-- Ensure only one unlock per user per parlay
CREATE UNIQUE INDEX IF NOT EXISTS unique_user_parlay_unlock
ON parlay_unlocks (user_id, parlay_id);

-- Atomic balance deduction function
CREATE OR REPLACE FUNCTION deduct_user_balance(
  p_user_id uuid,
  p_amount_cents integer
) RETURNS integer AS $$
DECLARE
  new_balance integer;
BEGIN
  -- Atomically deduct balance and return new balance
  UPDATE users
  SET balance_cents = balance_cents - p_amount_cents
  WHERE id = p_user_id
    AND balance_cents >= p_amount_cents
  RETURNING balance_cents INTO new_balance;
  
  -- Return new balance, or NULL if insufficient balance
  RETURN new_balance;
END;
$$ LANGUAGE plpgsql;

-- Atomic balance increment function (for rollbacks)
CREATE OR REPLACE FUNCTION increment_user_balance(
  p_user_id uuid,
  p_amount_cents integer
) RETURNS integer AS $$
DECLARE
  new_balance integer;
BEGIN
  -- Atomically increment balance and return new balance
  UPDATE users
  SET balance_cents = balance_cents + p_amount_cents
  WHERE id = p_user_id
  RETURNING balance_cents INTO new_balance;
  
  RETURN new_balance;
END;
$$ LANGUAGE plpgsql;
