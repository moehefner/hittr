import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { ensureUserRow } from "@/lib/auth/ensureUserRow";
import { deleteCached } from "@/lib/odds/cache";
import Stripe from "stripe";

// Disable body parsing, we need raw body for signature verification
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("Webhook: Missing signature or secret");
    return new NextResponse("Webhook error", { status: 400 });
  }

  // Get raw body
  const body = await req.text();

  let event: Stripe.Event;

  // Verify signature
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    console.error("Webhook: Invalid signature", err.message);
    return new NextResponse(`Invalid signature: ${err.message}`, { status: 400 });
  }

  const supabase = createSupabaseServiceRoleClient();

  // Event allowlist
  const ALLOWED_EVENTS = new Set([
    "payment_intent.succeeded",
    "account.updated",
    "checkout.session.completed",
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
    "transfer.paid",
  ]);

  if (!ALLOWED_EVENTS.has(event.type)) {
    return new Response("Ignored", { status: 200 });
  }

  try {
    // Handle checkout.session.completed
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id;
      const customerId = session.customer;

      if (!userId || !customerId || typeof customerId !== "string") {
        console.error("Webhook: Missing user_id or customer in checkout.session.completed");
        return new NextResponse("Invalid metadata", { status: 400 });
      }

      // Ensure user exists (auto-heal)
      await ensureUserRow(userId);

      // Link Stripe customer to user
      const { error: updateError } = await supabase
        .from("users")
        .update({ stripe_customer_id: customerId })
        .eq("id", userId);

      if (updateError) {
        console.error("Webhook: Failed to update stripe_customer_id", updateError);
        return new NextResponse("Database error", { status: 500 });
      }

      // Handle creator subscription checkout
      if (
        session.mode === "subscription" &&
        session.subscription &&
        session.metadata?.type === "creator_subscription"
      ) {
        // Retrieve full subscription from Stripe
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        // Validate subscription
        if (subscription.status !== "active") {
          console.log("Webhook: Creator subscription not active yet", {
            event: event.type,
            subscription_status: subscription.status,
            user_id: userId?.substring(0, 8) + "...",
          });
          return NextResponse.json({ received: true });
        }

        // Validate price ID
        const hasCreatorPrice = subscription.items.data.some(
          (item) => item.price.id === process.env.STRIPE_CREATOR_PRICE_ID
        );

        if (!hasCreatorPrice) {
          console.log("Webhook: Subscription does not match creator price ID", {
            event: event.type,
            user_id: userId?.substring(0, 8) + "...",
          });
          return NextResponse.json({ received: true });
        }

        const subscriptionId = subscription.id;

        // Idempotency check: If creator row already exists with this subscription_id, return early
        const { data: existingCreator } = await supabase
          .from("creators")
          .select("id, subscription_id")
          .eq("user_id", userId)
          .maybeSingle();

        if (existingCreator && existingCreator.subscription_id === subscriptionId) {
          console.log("Webhook: Creator subscription already processed", {
            event: event.type,
            subscription_id: subscriptionId.substring(subscriptionId.length - 6),
            user_id: userId?.substring(0, 8) + "...",
          });
          return NextResponse.json({ received: true });
        }

        // Update users.is_creator = true
        const { error: userUpdateError } = await supabase
          .from("users")
          .update({ is_creator: true })
          .eq("id", userId);

        if (userUpdateError) {
          console.error("Webhook: Failed to update users.is_creator", userUpdateError);
          // Continue anyway - creator row is more important
        }

        // Upsert creator row
        const { error: creatorError } = await supabase.from("creators").upsert(
          {
            user_id: userId,
            subscription_id: subscriptionId,
            subscription_status: "active",
            subscription_started_at: new Date().toISOString(),
            has_active_subscription: true,
            stripe_customer_id: customerId,
            creator_since: new Date().toISOString(),
          },
          {
            onConflict: "user_id",
          }
        );

        if (creatorError) {
          console.error("Webhook: Failed to upsert creator", creatorError);
          return new NextResponse("Database error", { status: 500 });
        }

        console.log("Webhook: Creator subscription activated", {
          event: event.type,
          subscription_id: subscriptionId.substring(subscriptionId.length - 6),
          user_id: userId?.substring(0, 8) + "...",
        });

        // Create notification for creator activation
        try {
          const { createNotification } = await import("@/lib/server/notifications");
          await createNotification({
            user_id: userId,
            type: "creator_activated",
            title: "Creator Activated",
            body: "You are now a creator on Hittr",
          });
        } catch (notifError) {
          // Silent fail - notification is non-critical
        }

        return NextResponse.json({ received: true });
      }

      console.log("Stripe event processed", {
        event: event.type,
        customer_id: customerId?.substring(0, 8) + "...",
      });
    }

    // Handle customer.subscription.created
    else if (event.type === "customer.subscription.created") {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      const subscriptionId = subscription.id;
      const status = subscription.status;

      if (status === "active") {
        // Find user by stripe_customer_id
        const { data: user, error: userError } = await supabase
          .from("users")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single();

        let userId: string;
        
        if (userError || !user) {
          // Try to get userId from subscription metadata (fallback)
          const metadataUserId = subscription.metadata?.user_id;
          if (!metadataUserId) {
            console.error("Webhook: User not found for customer", customerId, userError);
            return new NextResponse("User not found", { status: 404 });
          }
          
          userId = metadataUserId;
          
          // Auto-create user if missing
          await ensureUserRow(userId);
          
          // Update user with customer_id for future lookups
          await supabase
            .from("users")
            .update({ stripe_customer_id: customerId })
            .eq("id", userId);
        } else {
          userId = user.id;
        }

        // Upsert creator with active subscription
        const { error: creatorError } = await supabase
          .from("creators")
          .upsert(
            {
              user_id: userId,
              has_active_subscription: true,
              subscription_id: subscriptionId,
              subscription_status: "active",
              creator_since: new Date().toISOString(),
            },
            {
              onConflict: "user_id",
            }
          );

        if (creatorError) {
          console.error("Webhook: Failed to create/update creator", creatorError);
          return new NextResponse("Database error", { status: 500 });
        }

        console.log("Stripe event processed", {
          event: event.type,
          subscription_id: subscriptionId?.substring(0, 8) + "...",
        });
      }
    }

    // Handle customer.subscription.updated
    else if (event.type === "customer.subscription.updated") {
      const subscription = event.data.object as Stripe.Subscription;
      const subscriptionId = subscription.id;
      const status = subscription.status;
      const customerId = subscription.customer as string;

      // Find creator by subscription_id
      const { data: creator, error: creatorError } = await supabase
        .from("creators")
        .select("id, user_id")
        .eq("subscription_id", subscriptionId)
        .maybeSingle();

      if (creatorError || !creator) {
        // Not a creator subscription or doesn't exist - ignore
        console.log("Webhook: Creator not found for subscription update", {
          event: event.type,
          subscription_id: subscriptionId.substring(subscriptionId.length - 6),
        });
        return NextResponse.json({ received: true });
      }

      // Check if status changed from active to non-active
      const isActive = status === "active";

      // Update creator subscription status (guarded by subscription_id)
      const { error: updateError } = await supabase
        .from("creators")
        .update({
          has_active_subscription: isActive,
          subscription_status: status,
        })
        .eq("subscription_id", subscriptionId);

      if (updateError) {
        console.error("Webhook: Failed to update creator subscription", updateError);
        return new NextResponse("Database error", { status: 500 });
      }

      // Update users.is_creator based on subscription status
      const { error: userUpdateError } = await supabase
        .from("users")
        .update({ is_creator: isActive })
        .eq("id", creator.user_id);

      if (userUpdateError) {
        console.error("Webhook: Failed to update users.is_creator", userUpdateError);
        // Continue - subscription status is updated
      }

      console.log("Webhook: Updated creator subscription", {
        event: event.type,
        subscription_id: subscriptionId.substring(subscriptionId.length - 6),
        status,
        user_id: creator.user_id.substring(0, 8) + "...",
      });

      // Invalidate subscription cache after database update
      try {
        await deleteCached(`creator:subscription:${creator.user_id}`);
      } catch (cacheError) {
        // Fail silently if Redis fails
      }
    }

    // Handle customer.subscription.deleted
    else if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const subscriptionId = subscription.id;

      // Find creator by subscription_id
      const { data: creator, error: creatorError } = await supabase
        .from("creators")
        .select("id, user_id")
        .eq("subscription_id", subscriptionId)
        .maybeSingle();

      if (creatorError || !creator) {
        // Not a creator subscription or doesn't exist - ignore
        console.log("Webhook: Creator not found for deleted subscription", {
          event: event.type,
          subscription_id: subscriptionId.substring(subscriptionId.length - 6),
        });
        return NextResponse.json({ received: true });
      }

      // Update creator subscription status (guarded by subscription_id)
      const { error: updateError } = await supabase
        .from("creators")
        .update({
          has_active_subscription: false,
          subscription_status: "canceled",
        })
        .eq("subscription_id", subscriptionId);

      if (updateError) {
        console.error("Webhook: Failed to update creator subscription status", updateError);
        return new NextResponse("Database error", { status: 500 });
      }

      // Update users.is_creator = false
      const { error: userUpdateError } = await supabase
        .from("users")
        .update({ is_creator: false })
        .eq("id", creator.user_id);

      if (userUpdateError) {
        console.error("Webhook: Failed to update users.is_creator", userUpdateError);
        // Continue - subscription status is updated
      }

      console.log("Webhook: Creator subscription canceled", {
        event: event.type,
        subscription_id: subscriptionId.substring(subscriptionId.length - 6),
        user_id: creator.user_id.substring(0, 8) + "...",
      });

      // Invalidate subscription cache after database update
      try {
        await deleteCached(`creator:subscription:${creator.user_id}`);
      } catch (cacheError) {
        // Fail silently if Redis fails
      }
    }

    // Handle payment_intent.succeeded
    else if (event.type === "payment_intent.succeeded") {
      const intent = event.data.object as Stripe.PaymentIntent;
      const { user_id, type } = intent.metadata || {};

      // Strict metadata validation
      if (!user_id || typeof user_id !== "string") {
        console.info("Webhook: Missing user_id metadata (non-blocking)", {
          event: event.type,
          id: intent.id,
          amount: intent.amount,
        });
        return new Response("Invalid metadata", { status: 200 });
      }

      // Ensure user exists (auto-heal)
      await ensureUserRow(user_id);

      // Handle wallet deposit
      if (type === "wallet_deposit") {
        const { deposit_cents } = intent.metadata;
        const depositAmount = parseInt(deposit_cents || "0", 10);

        if (depositAmount <= 0) {
          console.error("Webhook: Invalid deposit amount", deposit_cents);
          return new NextResponse("Invalid deposit amount", { status: 400 });
        }

        // Idempotency check for deposits
        const { data: existingDeposit } = await supabase
          .from("wallet_deposits")
          .select("id")
          .eq("stripe_payment_intent_id", intent.id)
          .maybeSingle();

        if (existingDeposit) {
          return new Response("Already processed", { status: 200 });
        }

        // Get current balance
        const { data: userData } = await supabase
          .from("users")
          .select("balance_cents")
          .eq("id", user_id)
          .single();

        if (!userData) {
          console.error(`Webhook: User not found for deposit ${user_id}`);
          return new NextResponse("User not found", { status: 404 });
        }

        const newBalance = (userData.balance_cents || 0) + depositAmount;

        // Insert deposit record
        const { error: depositError } = await supabase.from("wallet_deposits").insert({
          user_id,
          amount_cents: depositAmount,
          stripe_payment_intent_id: intent.id,
        });

        if (depositError) {
          console.error("Webhook: Failed to insert wallet deposit", depositError);
          return new NextResponse("Database error", { status: 500 });
        }

        // Update user balance
        const { error: balanceError } = await supabase
          .from("users")
          .update({ balance_cents: newBalance })
          .eq("id", user_id);

        if (balanceError) {
          console.error("Webhook: Failed to update user balance", balanceError);
          return new NextResponse("Database error", { status: 500 });
        }

        console.log("Stripe event processed", {
          event: event.type,
          id: intent.id,
          amount: intent.amount,
        });
        
        // Create notification for successful deposit
        const { createNotification } = await import("@/lib/server/notifications");
        await createNotification({
          user_id,
          type: "deposit_successful",
          title: "Balance Updated",
          body: `$${(depositAmount / 100).toFixed(2)} has been added to your balance`,
        });
        
        // Check and grant referral rewards if eligible (after deposit)
        const { checkAndRewardReferral } = await import("@/lib/server/referralRewards");
        await checkAndRewardReferral(user_id);
        
        return NextResponse.json({ received: true });
      }

      // Handle parlay unlock (existing logic)
      const { parlay_id, creator_id, price_cents } = intent.metadata;

      if (!parlay_id || !creator_id || !price_cents) {
        console.error("Webhook: Missing metadata in payment_intent.succeeded for unlock");
        return new NextResponse("Invalid metadata", { status: 400 });
      }

      const amount = intent.amount;
      const creatorCut = Math.floor(amount * 0.8);
      const platformCut = amount - creatorCut;

      // Check if unlock already exists (idempotency)
      const { data: existingUnlock } = await supabase
        .from("parlay_unlocks")
        .select("id")
        .eq("user_id", user_id)
        .eq("parlay_id", parlay_id)
        .maybeSingle();

      if (existingUnlock) {
        console.log(
          `Webhook: Unlock already exists for user ${user_id}, parlay ${parlay_id}`
        );
        return NextResponse.json({ received: true });
      }

      // Insert unlock record
      const { data: unlockDataArray, error: unlockError } = await supabase.from("parlay_unlocks").insert({
        user_id,
        parlay_id,
        price_cents: amount,
        creator_earnings_cents: creatorCut,
        platform_earnings_cents: platformCut,
        stripe_payment_intent_id: intent.id,
      }).select("id");

      if (unlockError || !unlockDataArray || unlockDataArray.length === 0) {
        console.error("Webhook: Failed to insert unlock", unlockError);
        return new NextResponse("Database error", { status: 500 });
      }

      const unlockId = unlockDataArray[0].id;

      // Insert platform ledger entry (20% rake) - idempotent check
      const { data: existingLedger } = await supabase
        .from("platform_ledger")
        .select("id")
        .eq("parlay_unlock_id", unlockId)
        .maybeSingle();

      if (!existingLedger) {
        const { error: ledgerError } = await supabase.from("platform_ledger").insert({
          parlay_unlock_id: unlockId,
          amount_cents: platformCut,
          creator_id,
          user_id,
        });

        if (ledgerError) {
          console.error("Webhook: Failed to insert platform ledger entry", ledgerError);
          // Don't fail the webhook, but log the error
        }
      }

      // Increment creator earnings (creators table)
      const { data: creatorData } = await supabase
        .from("creators")
        .select("earnings_cents")
        .eq("user_id", creator_id)
        .single();

      if (creatorData) {
        const newEarnings = (creatorData.earnings_cents || 0) + creatorCut;
        const { error: earningsError } = await supabase
          .from("creators")
          .update({ earnings_cents: newEarnings })
          .eq("user_id", creator_id);

        if (earningsError) {
          console.error("Webhook: Failed to update creator earnings", earningsError);
        } else {
          // Create notification for creator earnings
          const { createNotification } = await import("@/lib/server/notifications");
          await createNotification({
            user_id: creator_id,
            type: "creator_earnings",
            title: "Earnings Received",
            body: `You earned $${(creatorCut / 100).toFixed(2)} from a parlay unlock`,
          });
        }
      } else {
        console.warn(`Webhook: Creator not found for user ${creator_id}, skipping earnings update`);
      }

      // Platform earnings are tracked in parlay_unlocks.platform_earnings_cents
      // No need to update users.balance_cents (that's for creator wallet, not platform earnings)

      console.log("Stripe event processed", {
        event: event.type,
        id: intent.id,
        amount: intent.amount,
      });
    }

    // Handle account.updated
    else if (event.type === "account.updated") {
      const account = event.data.object as Stripe.Account;

      if (account.metadata?.user_id) {
        await supabase
          .from("creators")
          .update({
            payouts_enabled: account.payouts_enabled,
            stripe_account_id: account.id,
          })
          .eq("user_id", account.metadata.user_id);
      }
    }

    // Handle transfer.paid
    else if (event.type === "transfer.paid") {
      const transfer = event.data.object as Stripe.Transfer;

      if (transfer.id) {
        const { data: withdrawal } = await supabase
          .from("creator_withdrawals")
          .select("creator_id")
          .eq("stripe_transfer_id", transfer.id)
          .single();

        const { error: updateError } = await supabase
          .from("creator_withdrawals")
          .update({ status: "paid" })
          .eq("stripe_transfer_id", transfer.id);

        if (updateError) {
          // Silent fail - webhook errors are logged elsewhere
        } else if (withdrawal?.creator_id) {
          // Create notification for creator
          try {
            const { createNotification } = await import("@/lib/server/notifications");
            await createNotification({
              user_id: withdrawal.creator_id,
              type: "withdrawal_completed",
              title: "Withdrawal Completed",
              body: `Your withdrawal of $${(transfer.amount / 100).toFixed(2)} has been processed`,
            });
          } catch (notifError) {
            // Silent fail - notification is non-critical
          }
        }
      }
    }

    // Unhandled event type
    else {
      console.log("Stripe event processed", {
        event: event.type,
      });
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook: Unexpected error", error);
    return new NextResponse(`Webhook error: ${error.message}`, { status: 500 });
  }
}
