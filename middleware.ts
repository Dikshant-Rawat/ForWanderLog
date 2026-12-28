import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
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
    '/((?!_next/static|_next/image|favicon.ico|public|api/webhooks|auth|login|signup|(auth)).*\\.(?:svg|png|jpg|jpeg|gif|webp)$)',
  ],
};
