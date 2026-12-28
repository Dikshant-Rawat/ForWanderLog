-- ============================================================
-- ForWanderlog — Migration 00002
-- RPC: get_nearby_places (PostGIS ST_DWithin + filters)
-- ============================================================
-- Called by: /api/places/nearby/route.ts via supabase.rpc()
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_nearby_places(
  _lat        FLOAT,
  _lng        FLOAT,
  _radius_m   FLOAT,
  _categories place_category[]  DEFAULT NULL,
  _search     TEXT              DEFAULT NULL,
  _bookable   BOOLEAN           DEFAULT NULL,
  _limit      INT               DEFAULT 60,
  _offset     INT               DEFAULT 0,
  _user_id    UUID              DEFAULT NULL
)
RETURNS TABLE (
  -- core place fields
  id                UUID,
  name              TEXT,
  slug              TEXT,
  category          place_category,
  description       TEXT,
  address           TEXT,
  city              TEXT,
  state             TEXT,
  country           TEXT,
  postal_code       TEXT,
  cover_image_url   TEXT,
  image_urls        TEXT[],
  operating_hours   JSONB,
  amenities         TEXT[],
  vibe_tags         vibe_tag[],
  contact_info      JSONB,
  social_links      JSONB,
  is_bookable       BOOLEAN,
  booking_config    JSONB,
  avg_rating        NUMERIC,
  avg_crowd_level   NUMERIC,
  avg_wifi_rating   NUMERIC,
  avg_price_rating  NUMERIC,
  total_reviews     INT,
  total_visits      INT,
  is_verified       BOOLEAN,
  -- computed / enriched
  lat               FLOAT,
  lng               FLOAT,
  distance_m        FLOAT,
  is_saved          BOOLEAN,
  user_has_visited  BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    p.name,
    p.slug,
    p.category,
    p.description,
    p.address,
    p.city,
    p.state,
    p.country,
    p.postal_code,
    p.cover_image_url,
    p.image_urls,
    p.operating_hours,
    p.amenities,
    p.vibe_tags,
    p.contact_info,
    p.social_links,
    p.is_bookable,
    p.booking_config,
    p.avg_rating,
    p.avg_crowd_level,
    p.avg_wifi_rating,
    p.avg_price_rating,
    p.total_reviews,
    p.total_visits,
    p.is_verified,

    -- Extract lat / lng from PostGIS geography point
    ST_Y(p.location::geometry)                                              AS lat,
    ST_X(p.location::geometry)                                              AS lng,

    -- Great-circle distance in metres
    ST_Distance(p.location, ST_MakePoint(_lng, _lat)::geography)            AS distance_m,

    -- Has the calling user saved this place?
    CASE
      WHEN _user_id IS NULL THEN FALSE
      ELSE EXISTS (
        SELECT 1 FROM public.place_saves ps
        WHERE ps.user_id = _user_id AND ps.place_id = p.id
      )
    END                                                                      AS is_saved,

    -- Has the calling user checked in here?
    CASE
      WHEN _user_id IS NULL THEN FALSE
      ELSE EXISTS (
        SELECT 1 FROM public.user_visits uv
        WHERE uv.user_id = _user_id AND uv.place_id = p.id
      )
    END                                                                      AS user_has_visited

  FROM public.places p

  WHERE
    -- Active places only
    p.is_active = TRUE

    -- ── Geospatial filter ──────────────────────────────────────
    AND ST_DWithin(
      p.location,
      ST_MakePoint(_lng, _lat)::geography,
      _radius_m
    )

    -- ── Category filter (optional multi-select) ────────────────
    AND (_categories IS NULL OR p.category = ANY(_categories))

    -- ── Bookable filter ────────────────────────────────────────
    AND (_bookable IS NULL OR p.is_bookable = _bookable)

    -- ── Fuzzy name / description search ───────────────────────
    AND (
      _search IS NULL
      OR p.name       ILIKE '%' || _search || '%'
      OR p.description ILIKE '%' || _search || '%'
      OR p.city        ILIKE '%' || _search || '%'
    )

  -- Closest first, then highest rated
  ORDER BY distance_m ASC, p.avg_rating DESC

  LIMIT  _limit
  OFFSET _offset;
$$;

-- Grant execute to authenticated users (RLS already applied per table)
GRANT EXECUTE ON FUNCTION public.get_nearby_places TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_nearby_places TO anon;
