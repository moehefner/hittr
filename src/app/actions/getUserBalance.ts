"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getUserBalance() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { balanceCents: 0 };
  }

  const { data: userData } = await supabase
    .from("users")
    .select("balance_cents")
    .eq("id", user.id)
    .single();

  return {
    balanceCents: userData?.balance_cents || 0,
  };
}
