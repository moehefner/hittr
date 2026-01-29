"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateUserBio(bio: string) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Update bio in users table
  const { error } = await supabase
    .from("users")
    .update({ bio })
    .eq("id", user.id);

  if (error) {
    console.error("Error updating bio:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/account");
  return { success: true };
}
