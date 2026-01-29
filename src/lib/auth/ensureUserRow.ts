"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function ensureUserRow(userId: string, email?: string) {
  const supabase = await createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("id", userId)
    .single();

  if (existing) return;

  // Insert user
  await supabase.from("users").insert({
    id: userId,
    email,
    created_at: new Date().toISOString(),
  });

  // Ensure wallet exists (idempotent)
  await supabase.from("wallets").insert({
    user_id: userId,
    balance_cents: 0,
  }).then(() => {}).catch(() => {
    // Wallet might already exist, ignore error
  });
}
