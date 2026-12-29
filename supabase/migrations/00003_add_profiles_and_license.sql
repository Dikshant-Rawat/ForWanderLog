-- ============================================================
-- ForWanderlog — Migration: 00003_add_profiles_and_license.sql
-- Adds profiles table, license fields, and avatars storage bucket
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- ENUM: traveler_archetype
-- ────────────────────────────────────────────────────────────
CREATE TYPE traveler_archetype AS ENUM (
  'CAFE HOPPER',
  'STREET FOOD & SOLO TRIPS',
  'HERITAGE',
  'NATURE SEEKER',
  'ROAD TRIPPER',
  'NIGHT OWL'
);

-- ────────────────────────────────────────────────────────────
-- ENUM: travel_style
-- ────────────────────────────────────────────────────────────
CREATE TYPE travel_style AS ENUM (
  'HERITAGE',
  'STREET FOOD & SOLO TRIPS',
  'CULTURAL IMMERSION',
  'LUXURY',
  'BACKPACKING'
);

-- ────────────────────────────────────────────────────────────
-- PUBLIC PROFILES TABLE (extends Supabase auth.users)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.profiles (
  id              UUID            PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle          TEXT            NOT NULL UNIQUE,
  full_name       TEXT,
  home_base       TEXT,
  traveler_archetype  traveler_archetype,
  travel_style    travel_style,
  favorite_quote  TEXT,
  bio             TEXT,
  avatar_url      TEXT,
  license_number  INTEGER         NOT NULL DEFAULT nextval('wander_license_seq'::regclass),
  member_since    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  stamps_count    INTEGER         NOT NULL DEFAULT 0,
  onboarded       BOOLEAN         NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- SEQUENCE: wander_license_seq
-- ────────────────────────────────────────────────────────────
CREATE SEQUENCE IF NOT EXISTS public.wander_license_seq
  AS INTEGER
  START WITH 1
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

-- ────────────────────────────────────────────────────────────
-- TRIGGER: auto-update updated_at on profiles
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ────────────────────────────────────────────────────────────
-- Row Level Security (RLS)
-- ────────────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ── Profiles are viewable by all authenticated users ──
CREATE POLICY "Profiles are viewable by all authenticated users"
  ON public.profiles FOR SELECT TO authenticated
  USING (true);

-- ── Users can update their own profile ──
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ── Users can insert their own profile ──
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- ── Users can delete own profile (if no trips depend on it) ──
-- (No delete policy here to keep it simple; handle via app logic)

-- ────────────────────────────────────────────────────────────
-- POLICY: handle_new_user trigger helper
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  -- Only runs on insert into auth.users (via Supabase hook or manual)
  -- We'll also set up a Supabase Realtime trigger below
  NULL;
END;
$$;

-- ────────────────────────────────────────────────────────────
-- REALTIME / NOTIFICATION SETUP (optional)
-- ────────────────────────────────────────────────────────────
-- Grant realtime subscription on profiles for onboarding notifications
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON public.profiles TO anon;  -- for public license card view

-- ────────────────────────────────────────────────────────────
-- STORAGE BUCKET: avatars (public)
-- ────────────────────────────────────────────────────────────
-- Register the avatars bucket so we can reference it via Supabase CLI
-- This is typically done via: supabase storage bucket create avatars
-- Then make it public: supabase storage bucket update avatars --public
-- For now, we reference it in SQL; actual bucket creation is Supabase dashboard CLI

-- Grant public read access to avatars objects
-- Note: Actual bucket creation and public access is managed via Supabase dashboard
-- The path pattern will be: ${user.id}/avatar.${ext}

comment on table public.profiles is 'User profiles extending auth.users with Wander License data';
comment on column public.profiles.handle is 'Unique @handle, e.g. @mayaontheroad';
comment on column public.profiles.full_name is 'User full name for Wander License ID card';
comment on column public.profiles.home_base is 'User home base / city';
comment on column public.profiles.traveler_archetype is 'Traveler archetype enum';
comment on column public.profiles.travel_style is 'Travel style enum';
comment on column public.profiles.favorite_quote is 'Favorite quote, max 120 chars';
comment on column public.profiles.bio is 'Short bio, max 200 chars';
comment on column public.profiles.avatar_url is 'URL of avatar image in avatars storage bucket';
comment on column public.profiles.license_number is 'Auto-incremental license number, 0 = not yet issued';
comment on column public.profiles.member_since is 'Auto-set on user creation';
comment on column public.profiles.stamps_count is 'XP-based stamp count';
comment on column public.profiles.onboarded is 'Has the user completed onboarding?';
comment on column public.profiles.member_since is 'When the user joined';
