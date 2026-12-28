-- ============================================================
-- ForWanderlog — Migration 00003
-- RPC functions for Social Graph & Activity Feed
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Get user's friends (both directions)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_friends(_user_id UUID)
RETURNS TABLE (
  user_id        UUID,
  username       TEXT,
  display_name   TEXT,
  avatar_url     TEXT,
  current_city   TEXT,
  passport_level INT,
  total_xp       INT,
  is_verified    BOOLEAN,
  friendship_id  UUID,
  status         friendship_status,
  created_at     TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    u.id,
    u.username,
    u.display_name,
    u.avatar_url,
    u.current_city,
    u.passport_level,
    u.total_xp,
    u.is_verified,
    f.id AS friendship_id,
    f.status,
    f.created_at
  FROM public.users u
  JOIN public.friendships f
    ON (f.requester = _user_id AND f.addressee = u.id)
    OR (f.addressee = _user_id AND f.requester = u.id)
  WHERE f.status = 'accepted'
  ORDER BY f.created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_friends TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_friends TO anon;

-- ────────────────────────────────────────────────────────────
-- Get pending friend requests (incoming)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_pending_requests(_user_id UUID)
RETURNS TABLE (
  friendship_id  UUID,
  requester_id   UUID,
  username       TEXT,
  display_name   TEXT,
  avatar_url     TEXT,
  current_city   TEXT,
  passport_level INT,
  created_at     TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    f.id,
    f.requester,
    u.username,
    u.display_name,
    u.avatar_url,
    u.current_city,
    u.passport_level,
    f.created_at
  FROM public.friendships f
  JOIN public.users u ON u.id = f.requester
  WHERE f.addressee = _user_id AND f.status = 'pending'
  ORDER BY f.created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_pending_requests TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_requests TO anon;

-- ────────────────────────────────────────────────────────────
-- Get activity feed (friends' recent actions)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_activity_feed(
  _user_id   UUID,
  _limit     INT DEFAULT 30,
  _offset    INT DEFAULT 0
)
RETURNS TABLE (
  id          UUID,
  actor_id    UUID,
  actor_username TEXT,
  actor_display_name TEXT,
  actor_avatar_url   TEXT,
  action_type TEXT,
  place_id    UUID,
  place_name  TEXT,
  place_slug  TEXT,
  place_city  TEXT,
  place_category TEXT,
  place_cover_url TEXT,
  visit_id    UUID,
  visit_note  TEXT,
  visit_photos TEXT[],
  visit_visited_at TIMESTAMPTZ,
  review_id   UUID,
  review_rating SMALLINT,
  review_text TEXT,
  created_at  TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Get friend IDs first
  WITH friends AS (
    SELECT CASE
      WHEN f.requester = _user_id THEN f.addressee
      ELSE f.requester
    END AS friend_id
    FROM public.friendships f
    WHERE (f.requester = _user_id OR f.addressee = _user_id)
      AND f.status = 'accepted'
  ),
  recent_visits AS (
    SELECT
      uv.id AS visit_id,
      uv.user_id,
      uv.place_id,
      uv.note AS visit_note,
      uv.photos AS visit_photos,
      uv.visited_at,
      'checkin'::TEXT AS action_type,
      NULL::UUID AS review_id,
      NULL::SMALLINT AS review_rating,
      NULL::TEXT AS review_text
    FROM public.user_visits uv
    WHERE uv.user_id IN (SELECT friend_id FROM friends)
      AND uv.is_public = TRUE
    UNION ALL
    SELECT
      NULL::UUID,
      r.user_id,
      r.place_id,
      NULL::TEXT,
      r.photos,
      r.created_at,
      'review'::TEXT,
      r.id,
      r.overall_rating,
      r.review_text
    FROM public.reviews r
    WHERE r.user_id IN (SELECT friend_id FROM friends)
  )
  SELECT
    gen_random_uuid() AS id,
    rv.user_id AS actor_id,
    u.username AS actor_username,
    u.display_name AS actor_display_name,
    u.avatar_url AS actor_avatar_url,
    rv.action_type,
    p.id AS place_id,
    p.name AS place_name,
    p.slug AS place_slug,
    p.city AS place_city,
    p.category AS place_category,
    p.cover_image_url AS place_cover_url,
    rv.visit_id,
    rv.visit_note,
    rv.visit_photos,
    rv.visited_at,
    rv.review_id,
    rv.review_rating,
    rv.review_text,
    GREATEST(rv.visited_at, COALESCE(rv.review_text, '')::TIMESTAMPTZ) AS created_at
  FROM recent_visits rv
  JOIN public.users u ON u.id = rv.user_id
  JOIN public.places p ON p.id = rv.place_id
  ORDER BY created_at DESC
  LIMIT _limit
  OFFSET _offset;
$$;

GRANT EXECUTE ON FUNCTION public.get_activity_feed TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_feed TO anon;

-- ────────────────────────────────────────────────────────────
-- Send friend request
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.send_friend_request(_requester_id UUID, _addressee_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _fid UUID;
BEGIN
  -- Prevent self-friend
  IF _requester_id = _addressee_id THEN
    RAISE EXCEPTION 'Cannot send friend request to yourself';
  END IF;

  -- Check if request already exists (either direction)
  SELECT id INTO _fid
  FROM public.friendships
  WHERE (requester = _requester_id AND addressee = _addressee_id)
     OR (requester = _addressee_id AND addressee = _requester_id);

  IF _fid IS NOT NULL THEN
    RAISE EXCEPTION 'Friend request already exists';
  END IF;

  -- Create the request
  INSERT INTO public.friendships (requester, addressee, status)
  VALUES (_requester_id, _addressee_id, 'pending')
  RETURNING id INTO _fid;

  -- Create notification for addressee
  INSERT INTO public.notifications (recipient_id, actor_id, type, entity_type, entity_id, data)
  VALUES (_addressee_id, _requester_id, 'friend_request', 'friendship', _fid, jsonb_build_object('username', (SELECT username FROM public.users WHERE id = _requester_id)));

  RETURN _fid;
END;
$$;

GRANT EXECUTE ON FUNCTION public.send_friend_request TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Accept friend request
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.accept_friend_request(_friendship_id UUID, _user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify the user is the addressee
  UPDATE public.friendships
  SET status = 'accepted', updated_at = NOW()
  WHERE id = _friendship_id AND addressee = _user_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid friend request';
  END IF;

  -- Create notification for requester
  INSERT INTO public.notifications (recipient_id, actor_id, type, entity_type, entity_id, data)
  SELECT
    requester, _user_id, 'friend_accepted', 'friendship', _friendship_id,
    jsonb_build_object('username', (SELECT username FROM public.users WHERE id = _user_id))
  FROM public.friendships WHERE id = _friendship_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_friend_request TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Decline friend request
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.decline_friend_request(_friendship_id UUID, _user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.friendships
  SET status = 'blocked', updated_at = NOW()
  WHERE id = _friendship_id AND addressee = _user_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid friend request';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.decline_friend_request TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Remove friend
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.remove_friend(_friendship_id UUID, _user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.friendships
  WHERE id = _friendship_id
    AND (requester = _user_id OR addressee = _user_id)
    AND status = 'accepted';
END;
$$;

GRANT EXECUTE ON FUNCTION public.remove_friend TO authenticated;