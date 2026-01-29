"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import sharp from "sharp";

export async function updateAvatar(file: File) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process image: center crop to square, then resize to 400x400
    const processedBuffer = await sharp(buffer)
      .resize(400, 400, {
        fit: "cover",
        position: "center",
      })
      .jpeg({ quality: 90 }) // Convert to JPEG for consistency
      .toBuffer();

    // Upload processed image to Supabase Storage
    const fileName = `${user.id}.jpg`; // Always use .jpg after processing
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, processedBuffer, {
        contentType: "image/jpeg",
        upsert: true,
        owner: user.id,
      });

    if (uploadError) {
      console.error("Error uploading avatar:", uploadError);
      return { success: false, error: uploadError.message };
    }

    // Get public URL with cache busting
    const { data: { publicUrl } } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    // Add cache busting query parameter
    const avatarUrlWithCacheBust = `${publicUrl}?v=${Date.now()}`;

    // Update user's avatar_url
    const { error: updateError } = await supabase
      .from("users")
      .update({ avatar_url: avatarUrlWithCacheBust })
      .eq("id", user.id);

    if (updateError) {
      console.error("Error updating avatar URL:", updateError);
      return { success: false, error: updateError.message };
    }

    revalidatePath("/account");
    return { success: true, avatarUrl: avatarUrlWithCacheBust };
  } catch (error: any) {
    console.error("Error processing avatar:", error);
    return { 
      success: false, 
      error: error?.message || "Failed to process image. Please try again." 
    };
  }
}
