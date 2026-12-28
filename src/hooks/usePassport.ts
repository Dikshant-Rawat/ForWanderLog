'use client';

/**
 * usePassport — fetch passport stats, visited cities, and timeline.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

export interface VisitedCity {
  city: string;
  state: string | null;
  country: string;
  visit_count: number;
  unique_places: number;
  first_visit: string;
  last_visit: string;
}

export interface PassportStats {
  total_xp: number;
  passport_level: number;
  tier_label: string;
  xp_to_next_level: number;
  visit_count: number;
  city_count: number;
  review_count: number;
  booking_count: number;
  total_friends: number;
  badge_count: number;
}

export interface TimelineEntry {
  visit_id: string;
  place_id: string;
  place_name: string;
  place_slug: string;
  place_category: string;
  place_city: string;
  place_state: string | null;
  place_cover_url: string | null;
  place_lat: number;
  place_lng: number;
  note: string | null;
  photos: string[];
  visited_at: string;
  xp_earned: number;
}

export function usePassport() {
  const [stats, setStats] = useState<PassportStats | null>(null);
  const [cities, setCities] = useState<VisitedCity[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase.rpc('get_passport_stats', { _user_id: user.id } as any);
    if (error) throw error;
    return (data as PassportStats[])[0] || null;
  }, []);

  const fetchCities = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase.rpc('get_visited_cities', { _user_id: user.id } as any);
    if (error) throw error;
    return (data as VisitedCity[]) || [];
  }, []);

  const fetchTimeline = useCallback(async (limit = 50, offset = 0) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase.rpc('get_passport_timeline', {
      _user_id: user.id,
      _limit: limit,
      _offset: offset,
    } as any);
    if (error) throw error;
    return (data as TimelineEntry[]) || [];
  }, []);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsData, citiesData, timelineData] = await Promise.all([
        fetchStats(),
        fetchCities(),
        fetchTimeline(),
      ]);
      setStats(statsData);
      setCities(citiesData);
      setTimeline(timelineData);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchStats, fetchCities, fetchTimeline]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const refresh = useCallback(() => loadAll(), [loadAll]);

  return { stats, cities, timeline, isLoading, error, refresh };
}