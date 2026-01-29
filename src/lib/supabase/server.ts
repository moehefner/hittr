import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          cookieStore.set({ name, value: "", ...options });
        },
      },
    }
  );
}

/**
 * SYSTEM / SERVICE ROLE CLIENT
 * 
 * This client uses the service role key and bypasses Row Level Security (RLS).
 * 
 * ⚠️ WARNING: Only use this for system operations that require elevated permissions:
 * - Webhook handlers (no user session)
 * - Settlement jobs (system operations)
 * - Updating other users' data (creator earnings, referral rewards)
 * - Platform operations (ledger entries, system notifications)
 * 
 * NEVER use this for user-facing operations - always use createSupabaseServerClient() instead.
 * 
 * @returns Supabase client with service role permissions
 */
export function createSupabaseServiceRoleClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
