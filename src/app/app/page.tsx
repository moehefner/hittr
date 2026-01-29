// src/app/app/page.tsx
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import AppPageClient from "./AppPageClient";
import { AppHeaderServer } from "@/components/app/AppHeaderServer";

export const dynamic = "force-dynamic";

export default async function AppPage() {
  // Allow unauthenticated users to view /app
  // Auth checks happen at component level (e.g., unlock buttons redirect to /auth)
  
  return (
    <>
      <AppHeaderServer />
      <AppPageClient />
    </>
  );
}
