import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const res = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          res.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: any) {
          res.cookies.set({
            name,
            value: "",
            ...options,
          });
        },
      },
    }
  );

  // This is REQUIRED: it refreshes the session cookie
  const { data: { session } } = await supabase.auth.getSession();

  // Handle /auth route - redirect logged-in users to /app
  if (pathname.startsWith("/auth")) {
    if (session) {
      return NextResponse.redirect(new URL("/app", req.url));
    }
    return res;
  }

  // /app is accessible to everyone - no auth check in middleware
  // Individual pages/components will handle auth requirements

  return res;
}

// Apply middleware to all routes that need auth
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - static files
     * - images
     * - favicon
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
