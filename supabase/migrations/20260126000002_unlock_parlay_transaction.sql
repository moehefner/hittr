-- Create a transaction-safe function for unlocking parlays
-- This ensures balance deduction and unlock insert are atomic

CREATE OR REPLACE FUNCTION unlock_parlay_safe(
  p_user_id uuid,
  p_parlay_id uuid,
  p_unlock_price numeric
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_balance numeric;
  v_new_balance numeric;
  v_unlock_id uuid;
  v_result jsonb;
BEGIN
  -- Check if parlay exists and is pending
  IF NOT EXISTS (
    SELECT 1 FROM parlays 
    WHERE id = p_parlay_id AND status = 'pending'
  ) THEN
    RETURN jsonb_build_object('success', false, 'reason', 'PARLAY_NOT_FOUND_OR_SETTLED');
  END IF;

  -- Check if user is trying to unlock their own parlay
  IF EXISTS (
    SELECT 1 FROM parlays 
    WHERE id = p_parlay_id AND creator_id = p_user_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'reason', 'CANNOT_UNLOCK_OWN');
  END IF;

  -- Check if already unlocked
  IF EXISTS (
    SELECT 1 FROM parlay_unlocks 
    WHERE user_id = p_user_id AND parlay_id = p_parlay_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'reason', 'ALREADY_UNLOCKED');
  END IF;

  -- Get current balance
  SELECT balance INTO v_user_balance
  FROM users
  WHERE id = p_user_id;

  IF v_user_balance IS NULL THEN
    RETURN jsonb_build_object('success', false, 'reason', 'USER_NOT_FOUND');
  END IF;

  -- Check balance if price > 0
  IF p_unlock_price > 0 AND v_user_balance < p_unlock_price THEN
    RETURN jsonb_build_object('success', false, 'reason', 'INSUFFICIENT_BALANCE');
  END IF;

  -- Calculate new balance
  v_new_balance := v_user_balance - COALESCE(p_unlock_price, 0);

  -- Update balance (only if price > 0)
  IF p_unlock_price > 0 THEN
    UPDATE users
    SET balance = v_new_balance
    WHERE id = p_user_id;
  END IF;

  -- Insert unlock record
  INSERT INTO parlay_unlocks (user_id, parlay_id)
  VALUES (p_user_id, p_parlay_id)
  RETURNING id INTO v_unlock_id;

  -- Return success
  RETURN jsonb_build_object('success', true, 'unlock_id', v_unlock_id);
EXCEPTION
  WHEN unique_violation THEN
    -- Unlock already exists (race condition)
    RETURN jsonb_build_object('success', false, 'reason', 'ALREADY_UNLOCKED');
  WHEN OTHERS THEN
    -- Rollback is automatic in function
    RETURN jsonb_build_object('success', false, 'reason', 'UNLOCK_FAILED', 'error', SQLERRM);
END;
$$;
