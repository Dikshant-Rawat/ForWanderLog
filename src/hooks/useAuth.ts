'use client';

/**
 * useAuth — browser auth helper for ForWanderlog.
 *
 *  • `signInWithGoogle` kicks off Supabase's Google OAuth flow. After the
 *    OAuth callback the app lands back on a page; `ensureProfile` makes sure
 *    a row exists in `users` (first login picks a username).
 *  • `signInWithTwitter` kicks off Supabase's Twitter (X) OAuth flow.
 *  • `signInWithManual` handles email/password sign in, and `signUpWithManual`
 *    creates a new email/password account.
 *  • `user` / `profile` are kept fresh via the Supabase auth listener.
 *  • `signOut` ends the session.
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database';
import type { User as SupabaseUser } from '@supabase/supabase-js';

type User = Database['public']['Tables']['users']['Row'];

export interface UseAuth {
  user:        SupabaseUser | null;
  profile:     User | null;
  loading:     boolean;
  hasProfile:  boolean;
  error:       string | null;
  signInWithGoogle: () => void;
  signInWithTwitter: () => void;
  signInWithManual: (email: string, password: string) => Promise<boolean>;
  signUpWithManual: (email: string, password: string, name?: string) => Promise<boolean>;
  signOut:      () => Promise<void>;
  /** Ensure a users row exists for the current user; sets the username on first login. */
  ensureProfile:  (username?: string) => Promise<void>;
}

const OAUTH_REDIRECT = '/auth/callback';

export function useAuth(): UseAuth {
  const [user, setUser]       = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  // ── Subscribe to auth state ─────────────────────────────────
  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const authUser = data.session?.user ?? null;
      setUser(authUser);
      if (authUser) {
        loadProfile(authUser.id);
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user ?? null;
      setUser(authUser);
      if (authUser) loadProfile(authUser.id);
    });

    async function loadProfile(userId: string) {
      const { data, error: err } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (err) { setError(err.message); return; }
      setProfile(data ?? null);
      setLoading(false);
    }

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // ── Google OAuth ────────────────────────────────────────────
  const signInWithGoogle = useCallback(() => {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${appUrl}${OAUTH_REDIRECT}`,
        queryParams: { prompt: 'select_account' },
      },
    });
  }, []);

  // ── Twitter (X) OAuth ───────────────────────────────────────
  const signInWithTwitter = useCallback(() => {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    supabase.auth.signInWithOAuth({
      provider: 'twitter',
      options: {
        redirectTo: `${appUrl}${OAUTH_REDIRECT}`,
      },
    });
  }, []);

  // ── Email/password sign in ──────────────────────────────────
  const signInWithManual = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setError(null);
      if (!email || !password) {
        setError('Email and password are required');
        return false;
      }

      const { data, error: err } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (err) {
        setError(err.message);
        return false;
      }

      if (data.session?.user) {
        await ensureProfile();
      }
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // ── Email/password sign up ──────────────────────────────────
  const signUpWithManual = useCallback(
    async (email: string, password: string, name?: string): Promise<boolean> => {
      setError(null);
      if (!email || !password) {
        setError('Email and password are required');
        return false;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return false;
      }

      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name ?? '' },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin}/auth/callback`,
        },
      });

      if (err) {
        setError(err.message);
        return false;
      }

      // If email confirmation is required, there is no session yet.
      if (!data.session) {
        setError('Check your email to confirm your account before signing in.');
        return false;
      }

      if (data.session.user) {
        await ensureProfile(name);
      }
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  /** Create (or update) the users row. Called on first login to pick a username. */
  const ensureProfile = useCallback(
    async (username?: string) => {
      const { data: sessionData } = await supabase.auth.getSession();
      const authUser = sessionData.session?.user;
      if (!authUser) throw new Error('Not signed in');

      // Existing row?
      const existing = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (existing.data) {
        setProfile(existing.data);
        return;
      }

      const uname = username ?? defaultUsername({ email: authUser.email ?? null });
      const { data, error: err } = await supabase
        .from('users')
        .insert({
          id:           authUser.id,
          username:     uname,
          display_name: displayFrom({ email: authUser.email ?? null, user_metadata: authUser.user_metadata }),
        } as never)
        .select()
        .single();

      if (err) throw new Error(err.message);
      setProfile(data as User);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return {
    user,
    profile,
    loading,
    hasProfile: profile !== null,
    error,
    signInWithGoogle,
    signInWithTwitter,
    signInWithManual,
    signUpWithManual,
    signOut,
    ensureProfile,
  };
}

// ── helpers ───────────────────────────────────────────────────
function displayFrom(u: { email: string | null; user_metadata: Record<string, unknown> }) {
  const name = u.user_metadata?.full_name;
  if (typeof name === 'string' && name.trim()) return name.trim();
  const email = u.email ?? '';
  const local = email.split('@')[0] ?? 'traveler';
  return local.replace(/[._]+/g, ' ').trim() || 'Traveler';
}

function defaultUsername(u: { email: string | null }) {
  const raw = u.email?.split('@')[0] ?? 'wanderer';
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 20) || 'wanderer';
}
