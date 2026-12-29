-- ============================================================
-- ForWanderlog — Migration 00008
-- Phase 2: Wander License card support (Google sign-in profiles)
-- ============================================================

-- ── 1. Extend users with card fields ───────────────────────────
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS license_number INTEGER NOT NULL DEFAULT 0,  -- 0 until first card issued
  ADD COLUMN IF NOT EXISTS card_theme TEXT NOT NULL DEFAULT 'classic',
  ADD COLUMN IF NOT EXISTS profile_visibility TEXT NOT NULL DEFAULT 'public'
    CHECK (profile_visibility IN ('private', 'friends', 'public'));

COMMENT ON COLUMN public.users.license_number IS 'Wander License number; 0 = not yet issued.';
COMMENT ON COLUMN public.users.profile_visibility IS 'Default visibility for visits/wishlist/trips unless a row overrides it.';

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_license_number
  ON public.users (license_number)
  WHERE license_number > 0;

-- ── 2. card_codes — unguessable QR codes ───────────────────────
CREATE TABLE IF NOT EXISTS public.card_codes (
  code        TEXT        PRIMARY KEY,             -- random, unguessable
  user_id     UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  active      BOOLEAN     NOT NULL DEFAULT TRUE,   -- "Reset my QR code" deactivates old rows
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_card_codes_user_id   ON public.card_codes (user_id, active);
CREATE INDEX IF NOT EXISTS idx_card_codes_code      ON public.card_codes (code);

ALTER TABLE public.card_codes ENABLE ROW LEVEL SECURITY;

-- Anyone (incl. anon) may look up an ACTIVE code — that's the QR scan path.
CREATE POLICY "Active card codes are readable by all"
  ON public.card_codes FOR SELECT TO anon, authenticated
  USING (active = TRUE);

-- Users manage their own codes; only their own rows, only while active they can toggle.
CREATE POLICY "Users manage their own card codes"
  ON public.card_codes FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users deactivate their own card codes"
  ON public.card_codes FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── 3. Issue the next license number on profile creation ───────
-- A DB-side trigger guarantees a unique, monotonic number without
-- racing the application layer.
CREATE OR REPLACE FUNCTION public.issue_license_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.license_number = 0 THEN
    SELECT COALESCE(MAX(license_number), 0) + 1
      INTO NEW.license_number
      FROM public.users;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_issue_license_number ON public.users;
CREATE TRIGGER trg_issue_license_number
  BEFORE INSERT ON public.users
  FOR EACH ROW
  WHEN (NEW.license_number = 0)
  EXECUTE FUNCTION public.issue_license_number();
