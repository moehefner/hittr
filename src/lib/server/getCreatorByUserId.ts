import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorByUserId(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("creators")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Creator lookup error", {
      user_id: userId.slice(0, 8) + "...",
      error: error.message,
      code: error.code,
    });
    return null;
  }

  return data;
}
