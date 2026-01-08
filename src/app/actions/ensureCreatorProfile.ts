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

  // Create creator row (NO STRIPE DATA HERE)
  const { error: insertError } = await supabase
    .from("creators")
    .insert({
      user_id: user.id,
      subscription_status: "active",
    });

  if (insertError) {
    console.error("ensureCreatorProfile: Insert failed", {
      user_id: user.id.substring(0, 8) + "...",
      error: insertError.message,
      code: insertError.code,
    });
    throw new Error("Failed to initialize creator profile");
  }

  // Immediately re-fetch to verify insertion
  const verifyCreator = await getCreatorByUserId(user.id);

  if (!verifyCreator) {
    console.error("ensureCreatorProfile: Verification failed", {
      user_id: user.id.substring(0, 8) + "...",
      message: "Creator row inserted but not found on re-fetch",
    });
    throw new Error("Failed to verify creator profile creation");
  }

  return { ok: true };
}
