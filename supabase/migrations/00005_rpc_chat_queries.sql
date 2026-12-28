-- ============================================================
-- ForWanderlog — Migration 00005
-- RPC functions for Chat & LFG (Looking For Group)
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Get chat rooms (city-wise + LFG rooms)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_chat_rooms(_user_id UUID DEFAULT NULL)
RETURNS TABLE (
  id            UUID,
  name          TEXT,
  slug          TEXT,
  description   TEXT,
  city          TEXT,
  place_id      UUID,
  is_lfg        BOOLEAN,
  lfg_sport     TEXT,
  member_count  INT,
  created_by    UUID,
  created_at    TIMESTAMPTZ,
  is_member     BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id,
    r.name,
    r.slug,
    r.description,
    r.city,
    r.place_id,
    r.is_lfg,
    r.lfg_sport,
    r.member_count,
    r.created_by,
    r.created_at,
    FALSE::BOOLEAN AS is_member -- TODO: implement room membership tracking
  FROM public.chat_rooms r
  WHERE r.is_active = TRUE
  ORDER BY r.member_count DESC, r.is_lfg DESC, r.created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_chat_rooms TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_chat_rooms TO anon;

-- ────────────────────────────────────────────────────────────
-- Get chat messages for a room (paginated)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_chat_messages(
  _room_id   UUID,
  _limit     INT DEFAULT 50,
  _offset    INT DEFAULT 0
)
RETURNS TABLE (
  id          UUID,
  room_id     UUID,
  user_id     UUID,
  username    TEXT,
  display_name TEXT,
  avatar_url  TEXT,
  content     TEXT,
  media_urls  TEXT[],
  reply_to    UUID,
  is_deleted  BOOLEAN,
  created_at  TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    m.id,
    m.room_id,
    m.user_id,
    u.username,
    u.display_name,
    u.avatar_url,
    m.content,
    m.media_urls,
    m.reply_to,
    m.is_deleted,
    m.created_at
  FROM public.chat_messages m
  JOIN public.users u ON u.id = m.user_id
  WHERE m.room_id = _room_id AND m.is_deleted = FALSE
  ORDER BY m.created_at DESC
  LIMIT _limit
  OFFSET _offset;
$$;

GRANT EXECUTE ON FUNCTION public.get_chat_messages TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_chat_messages TO anon;

-- ────────────────────────────────────────────────────────────
-- Send a chat message
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.send_chat_message(
  _room_id    UUID,
  _user_id    UUID,
  _content    TEXT,
  _media_urls TEXT[] DEFAULT '{}',
  _reply_to   UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _msg_id UUID;
BEGIN
  IF LENGTH(TRIM(_content)) = 0 AND array_length(_media_urls, 1) IS NULL THEN
    RAISE EXCEPTION 'Message cannot be empty';
  END IF;

  INSERT INTO public.chat_messages (room_id, user_id, content, media_urls, reply_to)
  VALUES (_room_id, _user_id, _content, _media_urls, _reply_to)
  RETURNING id INTO _msg_id;

  RETURN _msg_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.send_chat_message TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Delete (soft-delete) a message
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.delete_chat_message(_message_id UUID, _user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.chat_messages
  SET is_deleted = TRUE, content = '[message deleted]'
  WHERE id = _message_id AND user_id = _user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_chat_message TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Create a new LFG (Looking For Group) room
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.create_lfg_room(
  _name        TEXT,
  _city        TEXT,
  _lfg_sport   TEXT,
  _created_by  UUID,
  _description TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _room_id UUID;
  _slug    TEXT;
BEGIN
  _slug := LOWER(REGEXP_REPLACE(_name, '[^a-z0-9]+', '-', 'g')) || '-' || LEFT(MD5(RANDOM()::TEXT), 4);

  INSERT INTO public.chat_rooms (name, slug, city, is_lfg, lfg_sport, created_by, description)
  VALUES (_name, _slug, _city, TRUE, _lfg_sport, _created_by, _description)
  RETURNING id INTO _room_id;

  RETURN _room_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_lfg_room TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Get LFG rooms only (for Teampup feature)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_lfg_rooms()
RETURNS TABLE (
  id            UUID,
  name          TEXT,
  slug          TEXT,
  description   TEXT,
  city          TEXT,
  lfg_sport     TEXT,
  member_count  INT,
  created_at    TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id,
    r.name,
    r.slug,
    r.description,
    r.city,
    r.lfg_sport,
    r.member_count,
    r.created_at
  FROM public.chat_rooms r
  WHERE r.is_active = TRUE AND r.is_lfg = TRUE
  ORDER BY r.created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_lfg_rooms TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_lfg_rooms TO anon;