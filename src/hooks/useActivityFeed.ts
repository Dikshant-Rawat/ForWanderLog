'use client';

/**
 * useActivityFeed — fetch and manage the social activity feed.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database';

type SupabaseRPCEntity = Database['public']['Functions'];

export interface FeedItem {
  id: string;
  actor_id: string;
  actor_username: string;
  actor_display_name: string;
  actor_avatar_url: string | null;
  action_type: 'checkin' | 'review';
  place_id: string;
  place_name: string;
  place_slug: string;
  place_city: string;
  place_category: string;
  place_cover_url: string | null;
  visit_id: string | null;
  visit_note: string | null;
  visit_photos: string[];
  visit_visited_at: string | null;
  review_id: string | null;
  review_rating: number | null;
  review_text: string | null;
  created_at: string;
}

interface UseActivityFeedState {
  items: FeedItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  hasMore: boolean;
}

export function useActivityFeed(limit = 30) {
  const [state, setState] = useState<UseActivityFeedState>({
    items: [],
    isLoading: true,
    isRefreshing: false,
    error: null,
    hasMore: true,
  });

  const fetchFeed = useCallback(async (append = false) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setState(s => ({ ...s, isLoading: false, items: [] }));
      return;
    }

    setState(s => ({ ...s, [append ? 'isRefreshing' : 'isLoading']: true, error: null }));

    try {
      // Type assertion needed because @supabase/ssr types rpc() arguments as 'undefined'
      const { data, error } = await supabase.rpc('get_activity_feed', {
        _user_id: user.id,
        _limit: limit,
        _offset: append ? state.items.length : 0,
      } as any);

      if (error) throw error;

      const newItems = (data ?? []) as FeedItem[];

      setState(s => ({
        ...s,
        items: append ? [...s.items, ...newItems] : newItems,
        isLoading: false,
        isRefreshing: false,
        hasMore: newItems.length === limit,
      }));
    } catch (err) {
      setState(s => ({
        ...s,
        isLoading: false,
        isRefreshing: false,
        error: (err as Error).message,
      }));
    }
  }, [limit, state.items.length]);

  useEffect(() => {
    fetchFeed();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = useCallback(() => fetchFeed(false), [fetchFeed]);
  const loadMore = useCallback(() => fetchFeed(true), [fetchFeed]);

  return { ...state, refresh, loadMore };
}