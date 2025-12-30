"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

type CreateParlayInput = {
  sport: string;
  legs: any[];
  confidence: string;
  isLocked: boolean;
  price: number | null;
  notes?: string;
};

export async function createParlay(input: CreateParlayInput) {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "creator") {
    throw new Error("Only creators can post parlays");
  }

  if (input.isLocked && (!input.price || input.price < 2)) {
    throw new Error("Locked parlays must have a price of at least $2");
  }

  const { error } = await supabase.from("parlays").insert({
    creator_id: user.id,
    sport: input.sport,
    legs: input.legs,
    confidence: input.confidence,
    is_locked: input.isLocked,
    price: input.isLocked ? input.price : null,
    notes: input.notes ?? null,
    status: "pending",
    created_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error("Failed to create parlay");
  }

  return { success: true };
}


