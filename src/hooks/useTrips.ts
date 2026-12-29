'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useFriends } from '@/hooks/useFriends';
import type { PlaceCategory } from '@/types/database';

export interface FriendsVisitedEntry {
  friendId: string;
  friendName: string | null;
  friendCity: string | null;
  friendState: string | null;
  placeId: string;
  placeName: string;
  placeCategory: PlaceCategory | null;
  visitedAt: string;
  note: string | null;
  isPublic: boolean;
}

export interface MutualWishlistEntry {
  placeId: string;
  placeName: string;
  city: string | null;
  cuisine: string | null;
  rating: number | null;
  joinedBy: string[];
  friendCount: number;
}

export interface TryNextPlace {
  placeId: string;
  placeName: string;
  city: string | null;
  category: PlaceCategory | null;
  distanceKm: number | null;
}

export function useTrips() {
  const { friends } = useFriends();
  const [friendsVisited, setFriendsVisited] = useState<FriendsVisitedEntry[]>([]);
  const [mutualWishlist, setMutualWishlist] = useState<MutualWishlistEntry[]>([]);
  const [tryNextPlaces, setTryNextPlaces] = useState<TryNextPlace[]>([]);
  const [myTrips, setMyTrips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    friendId: null,
    state: null,
    city: null,
    category: null,
  });

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      setError(authErr?.message || 'Not authenticated');
      setIsLoading(false);
      return;
    }

    // 1. Friends' visited
    const { data: visits, error: vErr } = await supabase
      .from('user_visits')
      .select('*, places(id, name, city, state, category, cuisine, rating, cover_image_url, location)')
      .order('visited_at', { ascending: false });
    if (vErr) {
      console.error('[useTrips] visits error:', vErr);
      setError(vErr.message);
      setIsLoading(false);
      return;
    }

    // Use default 'public' visibility - filter to public visits only
    const publicVisits = (visits ?? [])
      .filter((v: any) => v.is_public)
      .map((v: any) => ({
        friendId: v.user_id,
        friendName: (v.user as any)?.username || (v.user as any)?.display_name || null,
        friendCity: (v.user as any)?.current_city || null,
        friendState: (v.user as any)?.state || null,
        placeId: v.place_id,
        placeName: (v.places as any)?.name || 'Unknown',
        placeCategory: (v.places as any)?.category || null,
        visitedAt: v.visited_at,
        note: v.note || '',
        isPublic: true,
      }));

    setFriendsVisited(publicVisits);

    // 2. Mutual wishlist - simplified
    const mutual: MutualWishlistEntry[] = [];
    if (friends.length > 0) {
      // Get user's saved places
      const { data: mySavesData } = await supabase
        .from('place_saves')
        .select('place_id')
        .eq('user_id', user.id);
      const mySaves: string[] = (mySavesData ?? []) .map((r: any) => r.place_id) ?? [];

      for (const friend of friends) {
        const { data: friendSavesData } = await supabase
          .from('place_saves')
          .select('place_id')
          .eq('user_id', friend.id);
        const friendSaves: string[] = (friendSavesData ?? []) .map((r: any) => r.place_id) ?? [];
        const common = mySaves.filter((x: string) => friendSaves.includes(x));
        if (common.length > 0) {
          const { data: places } = await supabase
            .from('places')
            .select('id, name, city, cuisine, rating')
            .in('id', common);
          if (places) {
            for (const place of places as any[]) {
              mutual.push({
                placeId: place.id,
                placeName: place.name,
                city: place.city,
                cuisine: place.cuisine || null,
                rating: place.rating ?? null,
                joinedBy: [friend.id],
                friendCount: common.length,
              });
            }
          }
        }
      }
    }
    // Sort by friendCount descending
    mutual.sort((a, b) => b.friendCount - a.friendCount);
    setMutualWishlist(mutual);

    // 3. Try next
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const myLat = pos.coords.latitude;
          const myLng = pos.coords.longitude;
          const allVisitedPlaceIds = new Set(friendsVisited.map((f: any) => f.placeId));
          const near: TryNextPlace[] = [];
          for (const friend of friends) {
            const { data: fVisits } = await supabase
              .from('user_visits')
              .select('*, places(id, name, city, location)')
              .eq('user_id', friend.id)
              .order('visited_at', { ascending: false });
            if (!fVisits) continue;
            for (const v of fVisits as any[]) {
              const placeId = v.place_id;
              if (allVisitedPlaceIds.has(placeId)) continue;
              const loc = v.places?.location;
              if (!loc) continue;
              const place = v.places as any;
              const estimatedDistance = place.location
                ? Math.round(Math.sqrt(
                    Math.pow(place.location.coordinates?.[0] - myLat, 2) +
                    Math.pow(place.location.coordinates?.[1] - myLng, 2)
                  ) * 10) / 10
                : null;
              near.push({
                placeId,
                placeName: v.places?.name || 'Unknown',
                city: v.places?.city || null,
                category: v.places?.category || null,
                distanceKm: estimatedDistance,
              });
            }
          }
          near.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
          setTryNextPlaces(near.slice(0, 20));
        },
        () => setError('Could not access location'),
        { enableHighAccuracy: false, timeout: 8000 }
      );
    } else {
      setTryNextPlaces([]);
    }

    // 4. My trips — placeholder
    setMyTrips([]);

    setIsLoading(false);
  }, [friends]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    friendsVisited,
    mutualWishlist,
    tryNextPlaces,
    myTrips,
    isLoading,
    error,
    filters,
    setFilters,
    refresh: fetchAll,
  };
}