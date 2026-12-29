import { type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

/**
 * ForWanderlog — auth gate middleware.
 *
 * 1. Refreshes the Supabase session cookie on every request.
 * 2. Unauthenticated users on protected routes -> /signin.
 * 3. Authenticated users on /signin or /signup -> /explore (or /onboarding).
 */
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: do not run code between createServerClient and auth.getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // ── Route groups ────────────────────────────────────────────
  const protectedRoutes = ['/', '/home', '/explore', '/travelers', '/trips', '/onboarding'];
  const authRoutes = ['/signin', '/signup'];

  const isProtected = protectedRoutes.some((p) => pathname === p || pathname.startsWith(p + '/'));
  const isAuthRoute = authRoutes.some((p) => pathname === p || pathname.startsWith(p + '/'));

  // 1. Unauthenticated users on protected routes -> /signin
  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/signin';
    return NextResponse.redirect(url);
  }

  // 2. Authenticated users on /signin or /signup -> /explore (or /onboarding)
  if (user && isAuthRoute) {
    // Check if they've completed their Wander License.
    // Read from profiles table; fall back to user metadata.
    let onboarded = user.user_metadata?.hasCompletedOnboarding === true;
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarded')
        .eq('id', user.id)
        .maybeSingle();
      if (profile) onboarded = profile.onboarded === true;
    } catch {
      // profiles table may not exist yet — fall back to metadata.
    }

    const url = request.nextUrl.clone();
    if (!onboarded) {
      url.pathname = '/onboarding';
    } else {
      url.pathname = '/explore';
    }
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static, _next/image (Next.js internals)
     * - favicon.ico, public assets
     * - api/webhooks (inbound webhooks must skip auth)
     * - auth routes (login, signup, callback)
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api/webhooks|auth|login|signup).*)',
  ],
};
