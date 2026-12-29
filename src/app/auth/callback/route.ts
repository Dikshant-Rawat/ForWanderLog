import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * /auth/callback — OAuth code exchange + onboarding gate.
 *
 * Exchanges the OAuth code for a session, checks profiles.onboarded,
 * and redirects to /onboarding (false) or /travelers (true).
 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Called from a Route Handler — safe to ignore, middleware refreshes session.
          }
        },
      },
    },
  )

  const code = new URL(request.url).searchParams.get('code')

  if (code) {
    await supabase.auth.exchangeCodeForSession(code)

    // Check onboarded status
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      // Fetch profile from public.profiles
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarded')
        .eq('id', user.id)
        .maybeSingle()

      if (profile?.onboarded) {
        return NextResponse.redirect(`${origin}/travelers`)
      }
      return NextResponse.redirect(`${origin}/onboarding`)
    }
  }

  // No code or no user — send to signin
  return NextResponse.redirect(`${origin}/signin`)
}
