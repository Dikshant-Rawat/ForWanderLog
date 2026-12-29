-- Table for Zomato-sourced places (before coordinate geocoding)
CREATE TABLE IF NOT EXISTS public.zomato_places (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  cuisine TEXT,
  rating NUMERIC(3,2),
  price_range TEXT,       -- e.g. "₹50 for one"
  location_verified BOOLEAN NOT NULL DEFAULT FALSE,  -- false = name+city only, no coords yet
  source TEXT NOT NULL DEFAULT 'zomato',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast city+name queries
CREATE INDEX IF NOT EXISTS idx_zomato_places_city ON public.zomato_places (city);
CREATE INDEX IF NOT EXISTS idx_zomato_places_city_name ON public.zomato_places (city, restaurant_name);

-- RLS
ALTER TABLE public.zomato_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Zomato places are readable by all" ON public.zomato_places FOR SELECT TO anon, authenticated USING (true);

-- Unmatched Zomato entries (city-wise list, "Location not mapped")
ALTER TABLE public.zomato_unmatched ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read-only zomato_unmatched" ON public.zomato_unmatched FOR SELECT TO anon, authenticated;
