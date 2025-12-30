import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AccountPageClient } from "./AccountPageClient";
import {
  getAccountByUsername,
  getUnlockedParlaysForUser,
  getWalletHistory,
} from "@/lib/server/account";

export default async function AccountUsernamePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createSupabaseServerClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  // Fetch account user
  const accountUser = await getAccountByUsername(username);

  if (!accountUser) {
    notFound();
  }

  // Check if viewing own account
  const isOwnAccount = authUser?.id === accountUser.id;

  // Fetch data
  const unlockedParlays = await getUnlockedParlaysForUser(accountUser.id);
  const walletHistory = isOwnAccount
    ? await getWalletHistory(accountUser.id)
    : [];

  return (
    <AccountPageClient
      accountUser={accountUser}
      unlockedParlays={unlockedParlays}
      walletHistory={walletHistory}
      isOwnAccount={isOwnAccount}
      authUserId={authUser?.id ?? null}
    />
  );
}

