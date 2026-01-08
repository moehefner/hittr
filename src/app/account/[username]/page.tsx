import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AccountPageClient } from "./AccountPageClient";
import {
  getAccountByUsername,
  getUnlockedParlaysForUser,
  getWalletHistory,
} from "@/lib/server/account";
import { getCreatorDashboardStats } from "@/lib/server/creatorDashboardStats";
import { getCreatorWallet } from "@/app/actions/getCreatorWallet";
import { getCurrentUserWithUsername } from "@/lib/server/auth";
import { calculateWinRate } from "@/app/actions/calculateWinRate";
import { getCreatorParlays } from "@/app/actions/getCreatorParlays";

export default async function AccountUsernamePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createSupabaseServerClient();

  // Get authenticated user with guaranteed username
  const authUser = await getCurrentUserWithUsername();

  // If not authenticated, redirect to auth
  if (!authUser) {
    redirect("/auth");
  }

  // Fetch account user
  const accountUser = await getAccountByUsername(username);

  if (!accountUser) {
    console.log("Account: User not found by username", {
      username: username.substring(0, 8) + "...",
    });
    notFound();
  }

  // Check if viewing own account - redirect if username doesn't match
  const isOwnAccount = authUser.id === accountUser.id;

  if (!isOwnAccount && authUser.username?.toUpperCase() === username.toUpperCase()) {
    // Username matches but IDs don't - this shouldn't happen, but redirect to own account
    redirect(`/account/${authUser.username}`);
  }

  // Fetch data with safe defaults
  let unlockedParlays: any[] = [];
  let creatorParlays: any[] = [];
  let walletHistory: any[] = [];
  let dashboardStats = null;
  let isCreator = false;
  let creatorWallet = null;
  let creatorWinRate = "--";

  try {
    unlockedParlays = await getUnlockedParlaysForUser(accountUser.id);
  } catch (error) {
    console.error("Account error: Failed to fetch unlocked parlays", {
      user_id: accountUser.id.substring(0, 8) + "...",
      error: error instanceof Error ? error.message : "Unknown error",
    });
    // Continue with empty array
  }

  if (isOwnAccount) {
    try {
      walletHistory = await getWalletHistory(accountUser.id);
    } catch (error) {
      console.error("Account error: Failed to fetch wallet history", {
        user_id: accountUser.id.substring(0, 8) + "...",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      // Continue with empty array
    }

    try {
      dashboardStats = await getCreatorDashboardStats(accountUser.id);
    } catch (error) {
      console.error("Account error: Failed to fetch dashboard stats", {
        user_id: accountUser.id.substring(0, 8) + "...",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      // Continue with null
    }
  }

  // Check if user is a creator (safe - returns null if not found)
  try {
    const { data: creator } = await supabase
      .from("creators")
      .select("user_id")
      .eq("user_id", accountUser.id)
      .maybeSingle();

    isCreator = !!creator;

    if (!creator) {
      console.log("Account: Creator record not found", {
        user_id: accountUser.id.substring(0, 8) + "...",
      });
    } else {
      // Fetch creator's parlays
      try {
        creatorParlays = await getCreatorParlays(accountUser.id);
      } catch (error) {
        console.error("Account error: Failed to fetch creator parlays", {
          user_id: accountUser.id.substring(0, 8) + "...",
          error: error instanceof Error ? error.message : "Unknown error",
        });
        // Continue with empty array
      }

      // Calculate win rate for creator
      try {
        creatorWinRate = await calculateWinRate(accountUser.id);
      } catch (error) {
        console.error("Account error: Failed to calculate win rate", {
          user_id: accountUser.id.substring(0, 8) + "...",
          error: error instanceof Error ? error.message : "Unknown error",
        });
        // Continue with default "--"
      }
    }
  } catch (error) {
    console.error("Account error: Failed to check creator status", {
      user_id: accountUser.id.substring(0, 8) + "...",
      error: error instanceof Error ? error.message : "Unknown error",
    });
    // Continue with isCreator = false
  }

  // Fetch creator wallet data if viewing own account and is creator
  if (isOwnAccount && isCreator) {
    try {
      creatorWallet = await getCreatorWallet(accountUser.id);
    } catch (error) {
      console.error("Account error: Failed to fetch creator wallet", {
        user_id: accountUser.id.substring(0, 8) + "...",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      // Continue with null
    }
  }

  // Ensure accountUser has all required fields with defaults
  const safeAccountUser = {
    ...accountUser,
    username: accountUser.username || "USER",
    balance: accountUser.balance || 0,
    balance_cents: accountUser.balance_cents || 0,
    referral_code: accountUser.referral_code || null,
    created_at: accountUser.created_at || new Date().toISOString(),
  };

  return (
    <AccountPageClient
      accountUser={safeAccountUser}
      unlockedParlays={unlockedParlays}
      walletHistory={walletHistory}
      isOwnAccount={isOwnAccount}
      authUserId={authUser.id}
      dashboardStats={dashboardStats}
      isCreator={isCreator}
      creatorWallet={creatorWallet}
      creatorParlays={creatorParlays}
      creatorWinRate={creatorWinRate}
    />
  );
}

