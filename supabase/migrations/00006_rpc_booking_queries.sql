-- ============================================================
-- ForWanderlog — Migration 00006
-- RPC functions for Bookings
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Get user's bookings (with place details)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_my_bookings(_user_id UUID)
RETURNS TABLE (
  id              UUID,
  place_id        UUID,
  place_name      TEXT,
  place_slug      TEXT,
  place_category  TEXT,
  place_address   TEXT,
  place_city      TEXT,
  place_cover_url TEXT,
  status          booking_status,
  slot_date       DATE,
  slot_start      TIME,
  slot_end        TIME,
  party_size      SMALLINT,
  amount_total    NUMERIC,
  currency        TEXT,
  confirmed_at    TIMESTAMPTZ,
  cancelled_at    TIMESTAMPTZ,
  special_requests TEXT,
  xp_earned       SMALLINT,
  created_at      TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.place_id,
    p.name AS place_name,
    p.slug AS place_slug,
    p.category AS place_category,
    p.address AS place_address,
    p.city AS place_city,
    p.cover_image_url AS place_cover_url,
    b.status,
    b.slot_date,
    b.slot_start,
    b.slot_end,
    b.party_size,
    b.amount_total,
    b.currency,
    b.confirmed_at,
    b.cancelled_at,
    b.special_requests,
    b.xp_earned,
    b.created_at
  FROM public.bookings b
  JOIN public.places p ON p.id = b.place_id
  WHERE b.user_id = _user_id
  ORDER BY b.slot_date DESC, b.slot_start DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_my_bookings TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_bookings TO anon;

-- ────────────────────────────────────────────────────────────
-- Get available slots for a place on a given date
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_available_slots(
  _place_id   UUID,
  _slot_date  DATE,
  _party_size SMALLINT DEFAULT 1
)
RETURNS TABLE (
  slot_start    TIME,
  slot_end      TIME,
  is_available BOOLEAN,
  price         NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH place_config AS (
    SELECT
      booking_config->>'slot_duration_minutes'::TEXT AS duration_mins,
      booking_config->>'price_per_slot'::TEXT AS price,
      operating_hours AS hours
    FROM public.places
    WHERE id = _place_id AND is_bookable = TRUE
  ),
  operating_hours AS (
    -- Extract today's hours
    SELECT
      (hours->>LOWER(TO_CHAR(_slot_date, 'day')))::JSONB->>'open' AS open_time,
      (hours->>LOWER(TO_CHAR(_slot_date, 'day')))::JSONB->>'close' AS close_time,
      (hours->>LOWER(TO_CHAR(_slot_date, 'day')))::JSONB->>'closed' AS is_closed
    FROM place_config
  ),
  duration AS (
    SELECT COALESCE((SELECT duration_mins FROM place_config)::INT, 60) AS mins
  ),
  all_slots AS (
    -- Generate all possible slots for the day
    SELECT
      open_time::TIME AS start_base,
      close_time::TIME AS end_base,
      (open_time::TIME + (s.n * (duration.mins || ' minutes')::INTERVAL))::TIME AS slot_start,
      (open_time::TIME + ((s.n + 1) * (duration.mins || ' minutes')::INTERVAL))::TIME AS slot_end
    FROM operating_hours
    CROSS JOIN duration
    CROSS JOIN generate_series(0, 23) AS s(n)
    WHERE open_time IS NOT NULL
      AND close_time IS NOT NULL
      AND (SELECT is_closed FROM operating_hours)::boolean IS NOT TRUE
      AND (open_time::TIME + (s.n * (duration.mins || ' minutes')::INTERVAL))::TIME < close_time::TIME
  ),
  booked_slots AS (
    -- Find already booked slots for this date/place
    SELECT b.slot_start, b.slot_end
    FROM public.bookings b
    WHERE b.place_id = _place_id
      AND b.slot_date = _slot_date
      AND b.status IN ('pending', 'confirmed')
  )
  SELECT
    a.slot_start,
    a.slot_end,
    NOT EXISTS (SELECT 1 FROM booked_slots b WHERE b.slot_start = a.slot_start) AS is_available,
    (SELECT price FROM place_config)::NUMERIC AS price
  FROM all_slots a
  ORDER BY a.slot_start;
$$;

GRANT EXECUTE ON FUNCTION public.get_available_slots TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_available_slots TO anon;

-- ────────────────────────────────────────────────────────────
-- Create a booking
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.create_booking(
  _user_id          UUID,
  _place_id         UUID,
  _slot_date        DATE,
  _slot_start       TIME,
  _party_size       SMALLINT,
  _special_requests TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _booking_id   UUID;
  _duration_mins INT;
  _price_per_slot NUMERIC;
  _slot_end     TIME;
  _amount       NUMERIC;
BEGIN
  -- Get place config
  SELECT
    (booking_config->>'slot_duration_minutes')::INT,
    (booking_config->>'price_per_slot')::NUMERIC
  INTO _duration_mins, _price_per_slot
  FROM public.places
  WHERE id = _place_id AND is_bookable = TRUE;

  IF _duration_mins IS NULL THEN
    RAISE EXCEPTION 'Place is not bookable';
  END IF;

  -- Calculate end time and total
  _slot_end := _slot_start + (_duration_mins || ' minutes')::INTERVAL;
  _amount := _price_per_slot;

  -- Check slot availability
  IF EXISTS (
    SELECT 1 FROM public.bookings
    WHERE place_id = _place_id
      AND slot_date = _slot_date
      AND slot_start = _slot_start
      AND status IN ('pending', 'confirmed')
  ) THEN
    RAISE EXCEPTION 'Slot is no longer available';
  END IF;

  -- Create booking
  INSERT INTO public.bookings (
    user_id, place_id, status,
    slot_date, slot_start, slot_end,
    party_size, amount_total, currency,
    special_requests, xp_earned
  ) VALUES (
    _user_id, _place_id, 'pending',
    _slot_date, _slot_start, _slot_end,
    _party_size, _amount, 'INR',
    _special_requests, 20
  )
  RETURNING id INTO _booking_id;

  -- Create notification
  INSERT INTO public.notifications (recipient_id, actor_id, type, entity_type, entity_id, data)
  SELECT
    p.submitted_by, _user_id, 'booking_update', 'booking', _booking_id,
    jsonb_build_object('place_name', p.name, 'status', 'pending')
  FROM public.places p
  WHERE p.id = _place_id AND p.submitted_by IS NOT NULL;

  RETURN _booking_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_booking TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Confirm a booking (simulate payment success)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.confirm_booking(_booking_id UUID, _user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.bookings
  SET status = 'confirmed', confirmed_at = NOW(), updated_at = NOW()
  WHERE id = _booking_id AND user_id = _user_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found or already processed';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.confirm_booking TO authenticated;

-- ────────────────────────────────────────────────────────────
-- Cancel a booking
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.cancel_booking(
  _booking_id       UUID,
  _user_id          UUID,
  _cancellation_reason TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.bookings
  SET status = 'cancelled', cancelled_at = NOW(), cancellation_reason = _cancellation_reason, updated_at = NOW()
  WHERE id = _booking_id
    AND user_id = _user_id
    AND status IN ('pending', 'confirmed');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found or already cancelled';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.cancel_booking TO authenticated;