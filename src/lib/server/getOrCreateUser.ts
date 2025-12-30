import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getOrCreateUserRow(authUser: {
  id: string;
  email?: string | null;
  user_metadata?: any;
}) {
  const supabase = await createSupabaseServerClient();

  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (existingUser) return existingUser;

  const username =
    authUser.user_metadata?.username ??
    authUser.email?.split("@")[0]?.toUpperCase() ??
    `USER_${authUser.id.slice(0, 6).toUpperCase()}`;

  const { data: newUser, error } = await supabase
    .from("users")
    .insert({
      id: authUser.id,
      email: authUser.email,
      username,
      balance: 0,
    })
    .select()
    .single();

  if (error || !newUser) {
    throw new Error("USER_CREATE_FAILED");
  }

  return newUser;
}

