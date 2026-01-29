"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCreatorByUserId } from "@/lib/server/getCreatorByUserId";

export async function ensureCreatorProfile() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Not authenticated");
  }

  // Fetch user
  const { data: dbUser } = await supabase
    .from("users")
    .select("id, is_creator")
    .eq("id", user.id)
    .maybeSingle();

  if (!dbUser?.is_creator) {
    throw new Error("User is not a creator");
  }

  // Check if creator row exists using authoritative helper
  const creator = await getCreatorByUserId(user.id);

  if (creator) {
    return { ok: true };
  }

  // Upsert creator row (idempotent - NO STRIPE DATA HERE)
  const { error: upsertError } = await supabase
    .from("creators")
    .upsert(
      {
        user_id: user.id,
        subscription_status: "active",
      },
      {
        onConflict: "user_id",
      }
    );

  if (upsertError) {
    console.error("ensureCreatorProfile: Upsert failed", {
      user_id: user.id.substring(0, 8) + "...",
      error: upsertError.message,
      code: upsertError.code,
    });
    // Don't throw - idempotent operation should not fail
  }

  return { ok: true };
}
