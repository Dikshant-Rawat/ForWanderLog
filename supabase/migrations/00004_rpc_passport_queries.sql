-- ============================================================
-- ForWanderlog — Migration 00004
-- RPC functions for Passport / Gamification
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Get user's visited cities with stats
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_visited_cities(_user_id UUID)
RETURNS TABLE (
  city           TEXT,
  state          TEXT,
  country        TEXT,
  visit_count    INT,
  unique_places  INT,
  first_visit    TIMESTAMPTZ,
  last_visit     TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.city,
    p.state,
    p.country,
    COUNT(*)::INT AS visit_count,
    COUNT(DISTINCT p.id)::INT AS unique_places,
    MIN(uv.visited_at) AS first_visit,
    MAX(uv.visited_at) AS last_visit
  FROM public.user_visits uv
  JOIN public.places p ON p.id = uv.place_id
  WHERE uv.user_id = _user_id
  GROUP BY p.city, p.state, p.country
  ORDER BY visit_count DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_visited_cities TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_visited_cities TO anon;

-- ────────────────────────────────────────────────────────────
-- Get passport stats (total XP, level, badges, cities visited)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_passport_stats(_user_id UUID)
RETURNS TABLE (
  total_xp           INT,
  passport_level     INT,
  tier_label         TEXT,
  xp_to_next_level   INT,
  visit_count        INT,
  city_count         INT,
  review_count       INT,
  booking_count      INT,
  total_friends      INT,
  badge_count        INT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    u.total_xp,
    u.passport_level,
    CASE u.passport_level
      WHEN 1 THEN 'Wanderer'
      WHEN 2 THEN 'Explorer'
      WHEN 3 THEN 'Adventurer'
      WHEN 4 THEN 'Trailblazer'
      WHEN 5 THEN 'Pathfinder'
      WHEN 6 THEN 'Nomad'
      WHEN 7 THEN 'Voyager'
      WHEN 8 THEN 'Pioneer'
      WHEN 9 THEN 'Legend'
      WHEN 10 THEN 'Wanderlog God'
      ELSE 'Wanderer'
    END AS tier_label,
    CASE u.passport_level
      WHEN 1 THEN 100 - u.total_xp
      WHEN 2 THEN 300 - u.total_xp
      WHEN 3 THEN 600 - u.total_xp
      WHEN 4 THEN 1000 - u.total_xp
      WHEN 5 THEN 1500 - u.total_xp
      WHEN 6 THEN 2200 - u.total_xp
      WHEN 7 THEN 3200 - u.total_xp
      WHEN 8 THEN 5000 - u.total_xp
      WHEN 9 THEN 10000 - u.total_xp
      ELSE 0
    END AS xp_to_next_level,
    (SELECT COUNT(*) FROM public.user_visits WHERE user_id = _user_id)::INT AS visit_count,
    (SELECT COUNT(DISTINCT city) FROM public.user_visits uv JOIN public.places p ON p.id = uv.place_id WHERE uv.user_id = _user_id)::INT AS city_count,
    (SELECT COUNT(*) FROM public.reviews WHERE user_id = _user_id)::INT AS review_count,
    (SELECT COUNT(*) FROM public.bookings WHERE user_id = _user_id AND status = 'completed')::INT AS booking_count,
    (SELECT COUNT(*) FROM public.friendships WHERE (requester = _user_id OR addressee = _user_id) AND status = 'accepted')::INT AS total_friends,
    0::INT AS badge_count -- badges feature coming later
  FROM public.users u
  WHERE u.id = _user_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_passport_stats TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_passport_stats TO anon;

-- ────────────────────────────────────────────────────────────
-- Get passport scrapbook timeline (all visits with place details)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_passport_timeline(
  _user_id   UUID,
  _limit     INT DEFAULT 50,
  _offset    INT DEFAULT 0
)
RETURNS TABLE (
  visit_id         UUID,
  place_id         UUID,
  place_name       TEXT,
  place_slug       TEXT,
  place_category   TEXT,
  place_city       TEXT,
  place_state      TEXT,
  place_cover_url  TEXT,
  place_lat        FLOAT,
  place_lng        FLOAT,
  note             TEXT,
  photos           TEXT[],
  visited_at       TIMESTAMPTZ,
  xp_earned        SMALLINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    uv.id AS visit_id,
    p.id AS place_id,
    p.name AS place_name,
    p.slug AS place_slug,
    p.category AS place_category,
    p.city AS place_city,
    p.state AS place_state,
    p.cover_image_url AS place_cover_url,
    ST_Y(p.location::geometry) AS place_lat,
    ST_X(p.location::geometry) AS place_lng,
    uv.note,
    uv.photos,
    uv.visited_at,
    uv.xp_earned
  FROM public.user_visits uv
  JOIN public.places p ON p.id = uv.place_id
  WHERE uv.user_id = _user_id
  ORDER BY uv.visited_at DESC
  LIMIT _limit
  OFFSET _offset;
$$;

GRANT EXECUTE ON FUNCTION public.get_passport_timeline TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_passport_timeline TO anon;

-- ────────────────────────────────────────────────────────────
-- Trigger to auto-update passport level based on XP
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_passport_level()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  -- Determine new level based on total_xp
  NEW.passport_level := CASE
    WHEN NEW.total_xp >= 10000 THEN 10
    WHEN NEW.total_xp >= 5000 THEN 9
    WHEN NEW.total_xp >= 3200 THEN 8
    WHEN NEW.total_xp >= 2200 THEN 7
    WHEN NEW.total_xp >= 1500 THEN 6
    WHEN NEW.total_xp >= 1000 THEN 5
    WHEN NEW.total_xp >= 600 THEN 4
    WHEN NEW.total_xp >= 300 THEN 3
    WHEN NEW.total_xp >= 100 THEN 2
    ELSE 1
  END;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_passport_level
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_passport_level();