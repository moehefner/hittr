"use server";

import { createSupabaseServerClient, createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe/server";
import { rateLimit } from "@/lib/rateLimit";

const MIN_WITHDRAWAL_CENTS = 2500;
const COOLDOWN_HOURS = 48;
const HOLD_HOURS = 72;

export async function requestCreatorWithdrawal(amountCents: number) {
  const supabase = await createSupabaseServerClient();

  // Authenticate
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  // Rate limiting: 3 withdrawal attempts per 10 minutes per creator
  const rateLimitResult = await rateLimit(
    `withdrawal:creator:${user.id}`,
    3,
    600 // 10 minutes in seconds
  );

  if (!rateLimitResult.allowed) {
    throw new Error("Please wait before requesting another withdrawal.");
  }

  // Fetch creator record
  const { data: creator, error: creatorError } = await supabase
    .from("creators")
    .select("user_id, stripe_account_id, payouts_enabled, earnings_cents")
    .eq("user_id", user.id)
    .maybeSingle();

  if (creatorError || !creator) {
    throw new Error("STRIPE_NOT_CONNECTED");
  }

  // Check Stripe Connect status
  if (!creator.stripe_account_id) {
    throw new Error("STRIPE_NOT_CONNECTED");
  }

  // Get Stripe account to check charges_enabled
  try {
    const account = await stripe.accounts.retrieve(creator.stripe_account_id);
    if (!account.charges_enabled) {
      throw new Error("STRIPE_NOT_CONNECTED");
    }
  } catch (error) {
    throw new Error("STRIPE_NOT_CONNECTED");
  }

  // Cooldown check - use service role to bypass RLS
  const serviceSupabase = createSupabaseServiceRoleClient();
  const { data: recentWithdrawal } = await serviceSupabase
    .from("creator_withdrawals")
    .select("created_at")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (recentWithdrawal) {
    const cooldownEnd = new Date(recentWithdrawal.created_at);
    cooldownEnd.setHours(cooldownEnd.getHours() + COOLDOWN_HOURS);

    if (new Date() < cooldownEnd) {
      throw new Error("WITHDRAWAL_COOLDOWN_ACTIVE");
    }
  }

  // Balance check - calculate available balance
  // Get all creator earnings from parlay_unlocks
  // Need to join through parlays to get parlay_unlocks
  const { data: allParlays } = await supabase
    .from("parlays")
    .select("id")
    .eq("creator_id", user.id);

  const parlayIds = allParlays?.map((p) => p.id) ?? [];

  if (parlayIds.length === 0) {
    throw new Error("INSUFFICIENT_BALANCE");
  }

  // Get all unlocks with creator earnings for this creator's parlays
  const { data: unlocks } = await supabase
    .from("parlay_unlocks")
    .select("creator_earnings_cents, created_at")
    .in("parlay_id", parlayIds);

  const now = new Date();
  const holdThreshold = new Date(now.getTime() - HOLD_HOURS * 60 * 60 * 1000);

  // Calculate available balance (earnings older than 72 hours)
  const availableEarnings =
    unlocks?.reduce((sum, unlock) => {
      const unlockDate = new Date(unlock.created_at);
      if (unlockDate < holdThreshold) {
        return sum + (unlock.creator_earnings_cents || 0);
      }
      return sum;
    }, 0) || 0;

  // Get total withdrawals - use service role to bypass RLS
  const { data: withdrawals } = await serviceSupabase
    .from("creator_withdrawals")
    .select("amount_cents")
    .eq("creator_id", user.id)
    .in("status", ["pending", "paid"]);

  const totalWithdrawn =
    withdrawals?.reduce((sum, w) => sum + (w.amount_cents || 0), 0) || 0;

  const availableBalance = availableEarnings - totalWithdrawn;

  // Validate minimum withdrawal
  if (amountCents < MIN_WITHDRAWAL_CENTS) {
    throw new Error("MIN_WITHDRAWAL_NOT_MET");
  }

  // Validate sufficient balance
  if (amountCents > availableBalance) {
    throw new Error("INSUFFICIENT_BALANCE");
  }

  // Idempotency check: prevent duplicate withdrawals
  const { data: existingWithdrawal } = await serviceSupabase
    .from("creator_withdrawals")
    .select("id, status")
    .eq("creator_id", user.id)
    .eq("amount_cents", amountCents)
    .neq("status", "failed")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingWithdrawal && existingWithdrawal.status !== "failed") {
    throw new Error("DUPLICATE_WITHDRAWAL_REQUEST");
  }

  // Insert withdrawal record FIRST with status = 'pending' (before Stripe transfer)
  const { data: withdrawalRecord, error: withdrawalError } = await serviceSupabase
    .from("creator_withdrawals")
    .insert({
      creator_id: user.id,
      amount_cents: amountCents,
      stripe_transfer_id: null, // Will be set after transfer
      status: "pending",
    })
    .select("id")
    .single();

  if (withdrawalError || !withdrawalRecord) {
    throw new Error("Failed to create withdrawal record");
  }

  // Perform Stripe transfer
  let transfer;
  try {
    transfer = await stripe.transfers.create({
      amount: amountCents,
      currency: "usd",
      destination: creator.stripe_account_id,
    });
  } catch (stripeError: any) {
    // If Stripe transfer fails, update withdrawal record to 'failed'
    await serviceSupabase
      .from("creator_withdrawals")
      .update({ status: "failed" })
      .eq("id", withdrawalRecord.id);
    throw new Error("STRIPE_TRANSFER_FAILED");
  }

  // Update withdrawal record with stripe_transfer_id and status = 'paid'
  // (Webhook will also update to 'paid' when transfer.paid fires, but we set it here since transfer is synchronous)
  const { error: updateError } = await serviceSupabase
    .from("creator_withdrawals")
    .update({
      stripe_transfer_id: transfer.id,
      status: "paid",
    })
    .eq("id", withdrawalRecord.id);

  if (updateError) {
    // Transfer succeeded but DB update failed - log but don't throw (money already sent)
    console.error("Failed to update withdrawal record with transfer ID", updateError);
  }

  // Decrement creator earnings from available balance source
  // We update creators.earnings_cents to reflect the withdrawal
  const newEarnings = (creator.earnings_cents || 0) - amountCents;
  const { error: earningsError } = await serviceSupabase
    .from("creators")
    .update({ earnings_cents: Math.max(0, newEarnings) })
    .eq("user_id", user.id);

  if (earningsError) {
    throw new Error("Failed to update creator earnings");
  }

  return { success: true };
}
