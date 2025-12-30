/**
 * User bootstrap logic
 * 
 * This function initializes a new user's database records after signup.
 * It creates:
 * - A user profile in the 'users' table
 * - A wallet record with balance = 0
 * 
 * This function is idempotent - safe to call multiple times.
 * It checks if the user already exists before creating records.
 * 
 * Should be called after successful Supabase auth signup.
 * 
 * @param supabase - Supabase client instance
 * @param userId - The Supabase auth user ID
 * @param email - The user's email address
 */

import { SupabaseClient } from "@supabase/supabase-js";

export async function bootstrapUser(
  supabase: SupabaseClient,
  userId: string,
  email: string
) {
  // Check if user already exists
  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("id", userId)
    .single();

  if (existingUser) return;

  // Create user record
  const { error: userError } = await supabase.from("users").insert({
    id: userId,
    email,
    role: "free",
    xp: 0,
    creator_level: null,
  });

  if (userError) {
    throw new Error("Failed to create user profile");
  }

  // Create wallet
  const { error: walletError } = await supabase.from("wallets").insert({
    user_id: userId,
    balance: 0,
  });

  if (walletError) {
    throw new Error("Failed to create wallet");
  }
}


