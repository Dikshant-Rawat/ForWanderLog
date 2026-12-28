/**
 * ForWanderlog — Supabase Browser Client
 * Usage: import { supabase } from '@/lib/supabase/client'
 */
import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';

// Singleton — safe to import in any Client Component or hook.
export const supabase = createBrowserClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
