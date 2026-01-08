import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Generates a random 6-character alphanumeric string
 */
function generateRandomString(length: number = 6): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Ensures the authenticated user has a username.
 * If username is NULL, generates one automatically: user_<6_random_chars>
 * This is idempotent and server-side only.
 */
export async function ensureUserHasUsername(userId: string): Promise<string> {
  const supabase = await createSupabaseServerClient();

  // Fetch current user data
  const { data: user, error: fetchError } = await supabase
    .from("users")
    .select("username")
    .eq("id", userId)
    .single();

  if (fetchError || !user) {
    console.error("Account error: User not found", {
      user_id: userId.substring(0, 8) + "...",
      error: fetchError?.message,
    });
    throw new Error("USER_NOT_FOUND");
  }

  // If username already exists, return it
  if (user.username) {
    return user.username;
  }

  // Generate new username
  let attempts = 0;
  const maxAttempts = 10;
  let newUsername: string | null = null;

  while (attempts < maxAttempts && !newUsername) {
    const randomSuffix = generateRandomString(6);
    const candidate = `user_${randomSuffix}`;

    // Check if username is available
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("username", candidate.toUpperCase())
      .maybeSingle();

    if (!existing) {
      newUsername = candidate;
    }
    attempts++;
  }

  if (!newUsername) {
    console.error("Account error: Failed to generate unique username", {
      user_id: userId.substring(0, 8) + "...",
      attempts,
    });
    throw new Error("FAILED_TO_GENERATE_USERNAME");
  }

  // Update user with new username
  const { error: updateError } = await supabase
    .from("users")
    .update({ username: newUsername.toUpperCase() })
    .eq("id", userId);

  if (updateError) {
    console.error("Account error: Failed to update username", {
      user_id: userId.substring(0, 8) + "...",
      error: updateError.message,
    });
    throw new Error("FAILED_TO_UPDATE_USERNAME");
  }

  console.log("Account: Username generated", {
    user_id: userId.substring(0, 8) + "...",
    username: newUsername.toUpperCase(),
  });

  return newUsername.toUpperCase();
}

/**
 * Gets the current authenticated user with guaranteed username.
 * If username is missing, generates one automatically.
 */
export async function getCurrentUserWithUsername() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return null;
  }

  // Ensure username exists
  const username = await ensureUserHasUsername(authUser.id);

  // Fetch full user data
  const { data: userRow, error } = await supabase
    .from("users")
    .select("id, username, balance_cents, referral_code, created_at")
    .eq("id", authUser.id)
    .single();

  if (error || !userRow) {
    console.error("Account error: Failed to fetch user data", {
      user_id: authUser.id.substring(0, 8) + "...",
      error: error?.message,
    });
    return null;
  }

  return {
    ...userRow,
    username: userRow.username || username, // Fallback to generated username
  };
}
