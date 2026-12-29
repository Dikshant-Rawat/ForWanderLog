-- RLS policy for wishlist (place_saves) visibility
-- Previously there was no policy on place_saves; now anon+auth can read
-- (client-side profile_visibility gating will further restrict what's shown)
CREATE POLICY "place_saves are readable by all"
  ON public.place_saves FOR SELECT TO anon, authenticated;

-- No changes to user_visits policies — existing policies already cover:
--   "Users see their own visits; public visits visible to all"
-- Friends-filtering is handled client-side using profile_visibility + areFriends().

-- Trips table and RPCs will be added in a later migration (schema not yet finalized).
-- For now, this migration only establishes the place_saves RLS baseline.