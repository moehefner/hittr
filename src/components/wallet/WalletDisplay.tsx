"use client";

import { useEffect, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";
import WalletCard from "@/components/wallet/WalletCard";

export default function WalletDisplay() {
  const [wallet, setWallet] = useState<{ balance: number } | null>(null);

  useEffect(() => {
    async function fetchWallet() {
      const { data: { user } } = await supabaseClient.auth.getUser();
      if (!user) return;

      const { data } = await supabaseClient
        .from("wallets")
        .select("balance")
        .eq("user_id", user.id)
        .single();

      if (data) setWallet(data);
    }
    fetchWallet();
  }, []);

  if (!wallet) return null;

  return <WalletCard balance={wallet.balance} />;
}

