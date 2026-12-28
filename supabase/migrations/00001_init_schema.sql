-- ============================================================
-- ForWanderlog — Production-Ready Supabase Schema
-- Migration: 00001_init_schema.sql
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Extensions
-- ────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "postgis";         -- geo queries on locations
CREATE EXTENSION IF NOT EXISTS "pg_trgm";         -- fuzzy full-text search

-- ────────────────────────────────────────────────────────────
-- ENUM types
-- ────────────────────────────────────────────────────────────
CREATE TYPE friendship_status   AS ENUM ('pending', 'accepted', 'blocked');
CREATE TYPE place_category      AS ENUM (
  'cafe', 'restaurant', 'bar', 'co_working', 'sports_turf',
  'gaming_zone', 'park', 'startup_hub', 'hidden_gem', 'other'
);
CREATE TYPE booking_status      AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE notification_type   AS ENUM (
  'friend_request', 'friend_accepted', 'place_checkin',
  'new_review', 'booking_update', 'mention'
);
CREATE TYPE vibe_tag            AS ENUM (
  'chill', 'lively', 'romantic', 'work_friendly', 'family_friendly',
  'hidden_gem', 'touristy', 'late_night', 'instagrammable', 'sports'
);

-- ────────────────────────────────────────────────────────────
-- USERS (extends Supabase Auth)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.users (
  id              UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username        TEXT        NOT NULL UNIQUE,
  display_name    TEXT        NOT NULL,
  avatar_url      TEXT,
  bio             TEXT,
  hometown        TEXT,                             -- user-set home city
  current_city    TEXT,                             -- last known city
  passport_level  SMALLINT    NOT NULL DEFAULT 1,   -- gamification tier 1-10
  total_xp        INTEGER     NOT NULL DEFAULT 0,   -- experience points
  is_verified     BOOLEAN     NOT NULL DEFAULT FALSE,
  is_public       BOOLEAN     NOT NULL DEFAULT TRUE, -- profile visibility
  website_url     TEXT,
  social_links    JSONB       NOT NULL DEFAULT '{}', -- { ig, twitter, linkedin }
  preferences     JSONB       NOT NULL DEFAULT '{}', -- notification / discovery prefs
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.users IS 'Public profiles extending Supabase auth.users.';

CREATE INDEX idx_users_username         ON public.users (username);
CREATE INDEX idx_users_current_city     ON public.users (current_city);
CREATE INDEX idx_users_passport_level   ON public.users (passport_level DESC);

-- ────────────────────────────────────────────────────────────
-- PLACES  (the core map entity)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.places (
  id                UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              TEXT          NOT NULL,
  slug              TEXT          NOT NULL UNIQUE,             -- URL-friendly id
  category          place_category NOT NULL,
  description       TEXT,
  address           TEXT          NOT NULL,
  city              TEXT          NOT NULL,
  state             TEXT,
  country           TEXT          NOT NULL DEFAULT 'IN',
  postal_code       TEXT,

  -- PostGIS point (SRID 4326 = WGS-84 lat/lng)
  location          GEOGRAPHY(POINT, 4326) NOT NULL,

  -- Rich metadata
  cover_image_url   TEXT,
  image_urls        TEXT[]        NOT NULL DEFAULT '{}',
  operating_hours   JSONB         NOT NULL DEFAULT '{}',       -- { mon: { open, close } }
  amenities         TEXT[]        NOT NULL DEFAULT '{}',       -- [ 'wifi', 'parking' ]
  vibe_tags         vibe_tag[]    NOT NULL DEFAULT '{}',
  contact_info      JSONB         NOT NULL DEFAULT '{}',       -- { phone, email, website }
  social_links      JSONB         NOT NULL DEFAULT '{}',

  -- Booking capability flag
  is_bookable       BOOLEAN       NOT NULL DEFAULT FALSE,
  booking_config    JSONB         NOT NULL DEFAULT '{}',       -- slot durations, prices

  -- Aggregate metrics (denormalized for fast reads, kept fresh by triggers)
  avg_rating        NUMERIC(3,2)  NOT NULL DEFAULT 0,
  avg_crowd_level   NUMERIC(3,2)  NOT NULL DEFAULT 0,         -- 1-5
  avg_wifi_rating   NUMERIC(3,2)  NOT NULL DEFAULT 0,         -- 1-5
  avg_price_rating  NUMERIC(3,2)  NOT NULL DEFAULT 0,         -- 1-5 (pocket-friendly)
  total_reviews     INTEGER       NOT NULL DEFAULT 0,
  total_visits      INTEGER       NOT NULL DEFAULT 0,

  -- Moderation
  is_verified       BOOLEAN       NOT NULL DEFAULT FALSE,
  is_active         BOOLEAN       NOT NULL DEFAULT TRUE,
  submitted_by      UUID          REFERENCES public.users(id) ON DELETE SET NULL,
  verified_by       UUID          REFERENCES public.users(id) ON DELETE SET NULL,

  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.places IS 'Core discoverable places powering the hyper-local map.';

CREATE INDEX idx_places_location     ON public.places USING GIST (location);
CREATE INDEX idx_places_city         ON public.places (city);
CREATE INDEX idx_places_category     ON public.places (category);
CREATE INDEX idx_places_avg_rating   ON public.places (avg_rating DESC);
CREATE INDEX idx_places_is_active    ON public.places (is_active);
CREATE INDEX idx_places_name_trgm    ON public.places USING GIN (name gin_trgm_ops);
CREATE INDEX idx_places_slug         ON public.places (slug);

-- ────────────────────────────────────────────────────────────
-- FRIENDSHIPS (bidirectional via a single row per pair)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.friendships (
  id          UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester   UUID            NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  addressee   UUID            NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status      friendship_status NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

  CONSTRAINT friendships_no_self_follow CHECK (requester <> addressee),
  CONSTRAINT friendships_unique_pair    UNIQUE (requester, addressee)
);

COMMENT ON TABLE public.friendships IS 'Directional friend graph; "accepted" means mutual.';

CREATE INDEX idx_friendships_requester  ON public.friendships (requester, status);
CREATE INDEX idx_friendships_addressee  ON public.friendships (addressee, status);

-- ────────────────────────────────────────────────────────────
-- USER_VISITS  (check-ins / "Been-There" passport stamps)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.user_visits (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  place_id     UUID        NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  visited_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  note         TEXT,                               -- personal scrapbook note
  photos       TEXT[]      NOT NULL DEFAULT '{}', -- user-uploaded photo URLs
  is_public    BOOLEAN     NOT NULL DEFAULT TRUE,
  xp_earned    SMALLINT    NOT NULL DEFAULT 10,   -- XP for this check-in
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.user_visits IS 'Check-ins powering the passport timeline and social feed.';

CREATE INDEX idx_user_visits_user_id    ON public.user_visits (user_id, visited_at DESC);
CREATE INDEX idx_user_visits_place_id   ON public.user_visits (place_id);
CREATE INDEX idx_user_visits_visited_at ON public.user_visits (visited_at DESC);

-- ────────────────────────────────────────────────────────────
-- REVIEWS  (multi-metric vibe ratings)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.reviews (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  place_id        UUID        NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  visit_id        UUID        REFERENCES public.user_visits(id) ON DELETE SET NULL,

  -- Core rating (1-5)
  overall_rating  SMALLINT    NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),

  -- Vibe-specific sub-ratings (nullable = not rated)
  crowd_level     SMALLINT    CHECK (crowd_level     BETWEEN 1 AND 5),
  wifi_rating     SMALLINT    CHECK (wifi_rating     BETWEEN 1 AND 5),
  price_rating    SMALLINT    CHECK (price_rating    BETWEEN 1 AND 5),  -- pocket-friendly
  ambiance_rating SMALLINT    CHECK (ambiance_rating BETWEEN 1 AND 5),

  review_text     TEXT,
  photos          TEXT[]      NOT NULL DEFAULT '{}',
  vibe_tags       vibe_tag[]  NOT NULL DEFAULT '{}',
  helpful_count   INTEGER     NOT NULL DEFAULT 0,
  is_verified     BOOLEAN     NOT NULL DEFAULT FALSE,  -- verified via booking

  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT reviews_one_per_user_place UNIQUE (user_id, place_id)
);

COMMENT ON TABLE public.reviews IS 'Multi-metric vibe reviews linked to places and optional visits.';

CREATE INDEX idx_reviews_place_id       ON public.reviews (place_id, overall_rating DESC);
CREATE INDEX idx_reviews_user_id        ON public.reviews (user_id);
CREATE INDEX idx_reviews_created_at     ON public.reviews (created_at DESC);

-- ────────────────────────────────────────────────────────────
-- BOOKINGS  (cafe reservations & turf/gaming slot bookings)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.bookings (
  id              UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID          NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  place_id        UUID          NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  status          booking_status NOT NULL DEFAULT 'pending',

  -- Slot details
  slot_date       DATE          NOT NULL,
  slot_start      TIME          NOT NULL,
  slot_end        TIME          NOT NULL,
  party_size      SMALLINT      NOT NULL DEFAULT 1 CHECK (party_size >= 1),

  -- Pricing snapshot (denormalized to survive price changes)
  amount_total    NUMERIC(10,2) NOT NULL DEFAULT 0,
  currency        CHAR(3)       NOT NULL DEFAULT 'INR',
  payment_intent  TEXT,                             -- payment gateway reference
  payment_meta    JSONB         NOT NULL DEFAULT '{}',

  -- Confirmation & cancellation
  confirmed_at    TIMESTAMPTZ,
  cancelled_at    TIMESTAMPTZ,
  cancellation_reason TEXT,
  special_requests TEXT,

  -- XP reward on completion
  xp_earned       SMALLINT      NOT NULL DEFAULT 20,

  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.bookings IS 'Cafe and turf/gaming slot booking records with payment tracking.';

CREATE INDEX idx_bookings_user_id    ON public.bookings (user_id, created_at DESC);
CREATE INDEX idx_bookings_place_id   ON public.bookings (place_id, slot_date);
CREATE INDEX idx_bookings_slot_date  ON public.bookings (slot_date, status);
CREATE INDEX idx_bookings_status     ON public.bookings (status);

-- ────────────────────────────────────────────────────────────
-- CHAT_ROOMS  (city-wise or place-specific rooms)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.chat_rooms (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT        NOT NULL,
  slug          TEXT        NOT NULL UNIQUE,
  description   TEXT,
  city          TEXT,                             -- NULL = global room
  place_id      UUID        REFERENCES public.places(id) ON DELETE CASCADE, -- place-specific
  is_lfg        BOOLEAN     NOT NULL DEFAULT FALSE, -- LFG/Teampup room flag
  lfg_sport     TEXT,                               -- e.g. 'football', 'chess'
  member_count  INTEGER     NOT NULL DEFAULT 0,
  is_active     BOOLEAN     NOT NULL DEFAULT TRUE,
  created_by    UUID        REFERENCES public.users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.chat_rooms IS 'City-wise and place-specific Realtime chat rooms.';

CREATE INDEX idx_chat_rooms_city     ON public.chat_rooms (city);
CREATE INDEX idx_chat_rooms_place_id ON public.chat_rooms (place_id);
CREATE INDEX idx_chat_rooms_is_lfg   ON public.chat_rooms (is_lfg);

-- ────────────────────────────────────────────────────────────
-- CHAT_MESSAGES
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.chat_messages (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id     UUID        NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  user_id     UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content     TEXT        NOT NULL,
  media_urls  TEXT[]      NOT NULL DEFAULT '{}',
  reply_to    UUID        REFERENCES public.chat_messages(id) ON DELETE SET NULL,
  is_deleted  BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.chat_messages IS 'Realtime messages inside city/place/LFG chat rooms.';

CREATE INDEX idx_chat_messages_room_id     ON public.chat_messages (room_id, created_at DESC);
CREATE INDEX idx_chat_messages_user_id     ON public.chat_messages (user_id);
CREATE INDEX idx_chat_messages_created_at  ON public.chat_messages (created_at DESC);

-- ────────────────────────────────────────────────────────────
-- NOTIFICATIONS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.notifications (
  id           UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_id UUID              NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  actor_id     UUID              REFERENCES public.users(id) ON DELETE CASCADE,
  type         notification_type NOT NULL,
  entity_type  TEXT,                         -- 'place' | 'review' | 'booking' etc.
  entity_id    UUID,
  data         JSONB             NOT NULL DEFAULT '{}',  -- rich payload
  is_read      BOOLEAN           NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.notifications IS 'In-app notification inbox.';

CREATE INDEX idx_notifications_recipient ON public.notifications (recipient_id, is_read, created_at DESC);

-- ────────────────────────────────────────────────────────────
-- PLACE_SAVES  (wishlist / saved spots)
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.place_saves (
  user_id    UUID        NOT NULL REFERENCES public.users(id)  ON DELETE CASCADE,
  place_id   UUID        NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, place_id)
);

CREATE INDEX idx_place_saves_user_id  ON public.place_saves (user_id);
CREATE INDEX idx_place_saves_place_id ON public.place_saves (place_id);

-- ────────────────────────────────────────────────────────────
-- TRIGGERS — auto-update updated_at on every relevant table
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_places_updated_at
  BEFORE UPDATE ON public.places
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_chat_messages_updated_at
  BEFORE UPDATE ON public.chat_messages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_friendships_updated_at
  BEFORE UPDATE ON public.friendships
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ────────────────────────────────────────────────────────────
-- TRIGGER — recalculate aggregate ratings on places after
-- INSERT / UPDATE / DELETE on reviews
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION refresh_place_aggregates()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  _pid UUID;
BEGIN
  _pid := COALESCE(NEW.place_id, OLD.place_id);

  UPDATE public.places p
  SET
    avg_rating       = COALESCE((SELECT AVG(overall_rating) FROM public.reviews r WHERE r.place_id = _pid), 0),
    avg_crowd_level  = COALESCE((SELECT AVG(crowd_level)   FROM public.reviews r WHERE r.place_id = _pid AND r.crowd_level IS NOT NULL), 0),
    avg_wifi_rating  = COALESCE((SELECT AVG(wifi_rating)   FROM public.reviews r WHERE r.place_id = _pid AND r.wifi_rating IS NOT NULL), 0),
    avg_price_rating = COALESCE((SELECT AVG(price_rating)  FROM public.reviews r WHERE r.place_id = _pid AND r.price_rating IS NOT NULL), 0),
    total_reviews    = (SELECT COUNT(*) FROM public.reviews r WHERE r.place_id = _pid)
  WHERE p.id = _pid;

  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_refresh_place_aggregates
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION refresh_place_aggregates();

-- ────────────────────────────────────────────────────────────
-- TRIGGER — increment total_visits on places after
-- INSERT on user_visits
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION increment_place_visits()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.places
  SET total_visits = total_visits + 1
  WHERE id = NEW.place_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_increment_place_visits
  AFTER INSERT ON public.user_visits
  FOR EACH ROW EXECUTE FUNCTION increment_place_visits();

-- ────────────────────────────────────────────────────────────
-- TRIGGER — increment user XP after visit or booking
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION award_xp_for_visit()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.users
  SET total_xp = total_xp + NEW.xp_earned
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_award_xp_visit
  AFTER INSERT ON public.user_visits
  FOR EACH ROW EXECUTE FUNCTION award_xp_for_visit();

CREATE TRIGGER trg_award_xp_booking
  AFTER INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION award_xp_for_visit();

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ────────────────────────────────────────────────────────────
ALTER TABLE public.users         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.places        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_visits   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_rooms    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place_saves   ENABLE ROW LEVEL SECURITY;

-- ── users ──
CREATE POLICY "Public profiles are viewable by all authenticated users"
  ON public.users FOR SELECT TO authenticated
  USING (is_public = TRUE OR id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ── places ──
CREATE POLICY "Active places are publicly readable"
  ON public.places FOR SELECT TO authenticated
  USING (is_active = TRUE);

CREATE POLICY "Authenticated users can submit places"
  ON public.places FOR INSERT TO authenticated
  WITH CHECK (submitted_by = auth.uid());

-- ── friendships ──
CREATE POLICY "Users see friendships they're part of"
  ON public.friendships FOR SELECT TO authenticated
  USING (requester = auth.uid() OR addressee = auth.uid());

CREATE POLICY "Users can send friend requests"
  ON public.friendships FOR INSERT TO authenticated
  WITH CHECK (requester = auth.uid());

CREATE POLICY "Addressee can update (accept/block) friendship"
  ON public.friendships FOR UPDATE TO authenticated
  USING (addressee = auth.uid());

CREATE POLICY "Parties can delete friendship"
  ON public.friendships FOR DELETE TO authenticated
  USING (requester = auth.uid() OR addressee = auth.uid());

-- ── user_visits ──
CREATE POLICY "Users see their own visits; public visits visible to all"
  ON public.user_visits FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR is_public = TRUE);

CREATE POLICY "Users create their own visits"
  ON public.user_visits FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users update their own visits"
  ON public.user_visits FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- ── reviews ──
CREATE POLICY "Reviews are publicly readable"
  ON public.reviews FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Users can insert their own review"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own review"
  ON public.reviews FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own review"
  ON public.reviews FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ── bookings ──
CREATE POLICY "Users see their own bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users create their own bookings"
  ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ── chat_rooms ──
CREATE POLICY "Chat rooms are visible to authenticated users"
  ON public.chat_rooms FOR SELECT TO authenticated USING (is_active = TRUE);

-- ── chat_messages ──
CREATE POLICY "Messages in active rooms are visible to authenticated users"
  ON public.chat_messages FOR SELECT TO authenticated USING (is_deleted = FALSE);

CREATE POLICY "Users can send messages"
  ON public.chat_messages FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can soft-delete own messages"
  ON public.chat_messages FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- ── notifications ──
CREATE POLICY "Users see their own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (recipient_id = auth.uid());

CREATE POLICY "Users update (mark read) their notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (recipient_id = auth.uid());

-- ── place_saves ──
CREATE POLICY "Users manage their own saves"
  ON public.place_saves FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ────────────────────────────────────────────────────────────
-- REALTIME — enable for social/live features
-- ────────────────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_visits;
ALTER PUBLICATION supabase_realtime ADD TABLE public.friendships;
