-- ============================================================
-- ForWanderlog — Migration: 00002_add_license_fields.sql
-- Adds Wander License / ID Card fields to the users table
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Add new columns to public.users for Wander License
-- ────────────────────────────────────────────────────────────
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS home_base TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS vibe_tag vibe_tag;  -- references existing vibe_tag enum
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS quote TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS photo_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- ────────────────────────────────────────────────────────────
-- Update existing rows to have default values where needed
-- ────────────────────────────────────────────────────────────
UPDATE public.users SET
  full_name = COALESCE(full_name, display_name),
  home_base = COALESCE(home_base, current_city),
  vibe_tag = COALESCE(vibe_tag, 'chill'::vibe_tag),
  quote = COALESCE(quote, ''),
  photo_url = COALESCE(photo_url, '')
WHERE full_name IS NULL OR home_base IS NULL OR vibe_tag IS NULL OR quote IS NULL OR photo_url IS NULL;

-- ────────────────────────────────────────────────────────────
-- Add index on username for faster lookups
-- ────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_users_username_new ON public.users (username);

-- ────────────────────────────────────────────────────────────
-- Add comment documenting the new fields
-- ────────────────────────────────────────────────────────────
COMMENT ON COLUMN public.users.full_name IS 'User''s full name for Wander License ID card';
COMMENT ON COLUMN public.users.home_base IS 'User''s home base / city for Wander License ID card';
COMMENT ON COLUMN public.users.vibe_tag IS 'User''s traveler vibe for Wander License ID card';
COMMENT ON COLUMN public.users.quote IS 'Custom quote (max 120 chars) for Wander License ID card';
COMMENT ON COLUMN public.users.photo_url IS 'Profile photo URL for Wander License ID card';
COMMENT ON COLUMN public.users.username IS 'Unique username/handle (@handle) for the user';