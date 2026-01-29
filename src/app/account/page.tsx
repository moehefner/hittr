import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserWithUsername } from "@/lib/server/auth";
import { getAccountByUsername } from "@/lib/server/account";
import { ensureUserRow } from "@/lib/auth/ensureUserRow";
import { getWalletTransactions } from "@/lib/server/getWalletTransactions";
import { getCreatorParlays } from "@/app/actions/getCreatorParlays";
import { calculateWinRate } from "@/app/actions/calculateWinRate";
import { getCreatorDashboardStats } from "@/lib/server/creatorDashboardStats";
import { getCreatorBalance } from "@/app/actions/getCreatorBalance";
import { getFollowers } from "@/app/actions/getFollowers";
import { getFollowing } from "@/app/actions/getFollowing";
import { getUnlockedParlaysForUser } from "@/app/actions/getUnlockedParlaysForUser";
import { getPaidPostEligibility } from "@/app/actions/getPaidPostEligibility";
import { Suspense } from "react";
import AccountPageClient from "./AccountPageClient";

export default async function AccountPage({
  searchParams,
}: {
  searchParams?: { tab?: string };
}) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/auth");
  }

  // Ensure user row exists (auto-heal)
  await ensureUserRow(authUser.id, authUser.email);

  // Get user with username
  const user = await getCurrentUserWithUsername();

  if (!user) {
    redirect("/auth");
  }

  // Fetch full account data (auto-heals if missing)
  const accountUser = await getAccountByUsername(user.username);

  // Trust auth session - don't log out users if profile row is missing
  // Database trigger should have created it, but if not, trust the session
  if (!accountUser) {
    // Log the issue but don't redirect - allow user to continue
    console.error("Account page: User profile not found but authenticated", {
      userId: authUser.id,
      username: user.username,
    });
  }

  // Early return if accountUser is missing (but still authenticated)
  if (!accountUser) {
    return (
      <div className="min-h-screen hero-gradient text-white font-sans flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-widest text-zinc-500">
            Setting up your account...
          </p>
        </div>
      </div>
    );
  }

  // Check if user is a creator and get payout status
  const { data: creator } = await supabase
    .from("creators")
    .select("user_id, stripe_account_id, payouts_enabled")
    .eq("user_id", accountUser.id)
    .maybeSingle();

  const isCreator = !!creator;

  // Get balance from accountUser (already fetched, server-authoritative)
  const userBalance = (accountUser.balance_cents || 0) / 100; // Convert cents to dollars

  // Fetch data based on user type
  let creatorParlays: any[] = [];
  let creatorWinRate = "--";
  let dashboardStats = null;
  let walletTransactions: any[] = [];
  let unlockedParlays: any[] = [];
  let followers: any[] = [];
  let following: any[] = [];

  // Fetch wallet transactions for all users
  try {
    walletTransactions = await getWalletTransactions(accountUser.id);
  } catch (error) {
    // Silent fail - wallet transactions are non-critical
  }

  // Fetch creator-specific data
  let creatorBalance = null;
  if (isCreator) {
    try {
      creatorParlays = await getCreatorParlays(accountUser.id);
    } catch (error) {
      console.error("Account error: Failed to fetch creator parlays", error);
    }

    try {
      creatorWinRate = await calculateWinRate(accountUser.id);
    } catch (error) {
      console.error("Account error: Failed to calculate win rate", error);
    }

    try {
      const stats = await getCreatorDashboardStats(accountUser.id);
      if (stats) {
        dashboardStats = {
          profileViews: stats.profileViews,
          totalUnlocks: stats.totalUnlocks,
          revenue: stats.revenue,
          conversion: stats.conversion,
        };
      }
    } catch (error) {
      console.error("Account error: Failed to fetch dashboard stats", error);
    }

    try {
      creatorBalance = await getCreatorBalance();
    } catch (error) {
      // Silent fail - balance is non-critical
    }
  }

  // Fetch paid post eligibility for creators
  let paidPostEligibility = null;
  if (isCreator) {
    try {
      paidPostEligibility = await getPaidPostEligibility();
    } catch (error) {
      // Silent fail - eligibility check is non-critical
    }
  }

  // Fetch unlocked parlays for all users
  try {
    unlockedParlays = await getUnlockedParlaysForUser(accountUser.id);
  } catch (error) {
    console.error("Account error: Failed to fetch unlocked parlays", error);
  }

  // Fetch followers/following
  let followingCount = 0;
  if (isCreator) {
    try {
      followers = await getFollowers(accountUser.id);
    } catch (error) {
      console.error("Account error: Failed to fetch followers", error);
    }
    // Also fetch following count for creators
    try {
      const followingList = await getFollowing(accountUser.id);
      followingCount = followingList.length;
    } catch (error) {
      // Silent fail - following count is non-critical
    }
  } else {
    try {
      following = await getFollowing(accountUser.id);
      followingCount = following.length;
    } catch (error) {
      console.error("Account error: Failed to fetch following", error);
    }
  }

  // Calculate total picks (sum of all parlay legs for creator)
  let totalPicks = 0;
  if (creatorParlays.length > 0) {
    totalPicks = creatorParlays.reduce((sum, parlay) => {
      return sum + (Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs.length : 0);
    }, 0);
  }

  return (
    <Suspense fallback={
      <div className="min-h-screen hero-gradient text-white font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-black uppercase tracking-widest text-zinc-500">Loading...</p>
        </div>
      </div>
    }>
      <AccountPageClient
        user={{
          ...accountUser,
          email: authUser.email,
          bio: (accountUser as any).bio || null,
          avatar_url: (accountUser as any).avatar_url || null,
        }}
         balance={userBalance}
        initialTab={searchParams?.tab ?? (isCreator ? "dashboard" : "unlocked")}
        isCreator={isCreator}
        creatorParlays={creatorParlays}
        creatorWinRate={creatorWinRate}
        dashboardStats={dashboardStats}
        walletTransactions={walletTransactions}
        totalPicks={totalPicks}
        unlockedParlays={unlockedParlays}
        followers={followers}
        following={following}
        followingCount={followingCount}
        creatorPayoutStatus={{
          stripeAccountId: creator?.stripe_account_id ?? null,
          payoutsEnabled: creator?.payouts_enabled ?? false,
        }}
        creatorBalance={creatorBalance ? {
          availableBalanceCents: creatorBalance.availableBalanceCents,
          pendingBalanceCents: creatorBalance.pendingBalanceCents,
          isCooldownActive: creatorBalance.isCooldownActive ?? false,
        } : null}
        paidPostEligibility={paidPostEligibility}
      />
    </Suspense>
  );
}
