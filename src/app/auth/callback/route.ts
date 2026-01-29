import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/auth-helpers-nextjs";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/app";
  const type = requestUrl.searchParams.get("type"); // "signup" or "recovery"

  if (code) {
    // Build redirect URL first (will be used if session is created)
    const redirectUrl = type === "recovery"
      ? new URL("/auth/reset-password", requestUrl.origin)
      : type === "signup"
        ? new URL("/auth/sign-in?confirmed=true", requestUrl.origin)
        : new URL(next, requestUrl.origin);

    // Use the SAME pattern as middleware - createServerClient with request cookies
    // Create redirect response that will hold cookies
    const redirectResponse = NextResponse.redirect(redirectUrl);
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: any) {
            // Set cookie directly on redirect response with ALL options preserved
            // This ensures cookies are compatible with https://hittr.vercel.app and Next.js App Router
            redirectResponse.cookies.set({
              name,
              value,
              path: options?.path || "/",
              domain: options?.domain,
              sameSite: options?.sameSite || "lax",
              secure: options?.secure !== undefined ? options.secure : process.env.NODE_ENV === "production",
              httpOnly: options?.httpOnly !== undefined ? options.httpOnly : true,
              maxAge: options?.maxAge,
              expires: options?.expires,
            });
          },
          remove(name: string, options: any) {
            redirectResponse.cookies.set({
              name,
              value: "",
              path: options?.path || "/",
              domain: options?.domain,
              sameSite: options?.sameSite || "lax",
              secure: options?.secure !== undefined ? options.secure : process.env.NODE_ENV === "production",
              httpOnly: options?.httpOnly !== undefined ? options.httpOnly : true,
              maxAge: 0,
            });
          },
        },
      }
    );

    // Exchange code for session - cookies will be set on redirectResponse via cookie handlers
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("Auth callback error:", error);
      // Redirect to auth page with error (no cookies needed)
      const errorRedirectUrl = new URL(`/auth?error=${encodeURIComponent(error.message)}`, requestUrl.origin);
      return NextResponse.redirect(errorRedirectUrl);
    }

    if (data.session) {
      return redirectResponse;
    }
  }

  // If no code or session creation failed, redirect to auth
  return NextResponse.redirect(new URL("/auth", requestUrl.origin));
}
