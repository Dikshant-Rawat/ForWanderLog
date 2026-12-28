'use client';

/**
 * usePlaces — fetches nearby places from the /api/places/nearby edge route.
 *
 * Features:
 * - Debounced re-fetch on viewport change (300 ms)
 * - Category & search filters
 * - Abort-controller per request to cancel stale in-flight calls
 * - Optimistic save-toggle (updates `is_saved` without refetch)
 */

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useTransition,
} from 'react';
import type { PlaceCard, PlaceCategory } from '@/types/database';

// ─── types ────────────────────────────────────────────────────

export interface NearbyFilters {
  radiusKm?:    number;
  categories?:  PlaceCategory[];
  search?:      string;
  bookable?:    boolean;
}

export interface UsePlacesState {
  places:      PlaceCard[];
  isLoading:   boolean;
  isRefetching: boolean;
  error:       string | null;
  hasMeta:     boolean;
  hasMore:     boolean;
  totalLoaded: number;
}

interface FetchMeta {
  lat:       number;
  lng:       number;
  radius_km: number;
  total:     number;
  limit:     number;
  offset:    number;
  has_more:  boolean;
}

interface ApiResponse {
  places: PlaceCard[];
  meta:   FetchMeta;
  error?: string;
}

// ─── hook ─────────────────────────────────────────────────────

export function usePlaces(
  lat: number | null,
  lng: number | null,
  filters: NearbyFilters = {},
) {
  const [state, setState] = useState<UsePlacesState>({
    places:       [],
    isLoading:    false,
    isRefetching: false,
    error:        null,
    hasMeta:      false,
    hasMore:      false,
    totalLoaded:  0,
  });

  const [, startTransition] = useTransition();
  const abortRef   = useRef<AbortController | null>(null);
  const debounceId = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Serialise filters for dep-array comparison
  const filtersKey = JSON.stringify(filters);

  const fetchPlaces = useCallback(
    async (appendMode = false) => {
      if (lat === null || lng === null) return;

      // Cancel previous in-flight request
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState((prev) => ({
        ...prev,
        isLoading:    !appendMode,
        isRefetching:  appendMode,
        error:         null,
      }));

      try {
        const searchQuery = filters.search?.trim() ?? '';

        let res: Response;
        if (searchQuery) {
          // Use the search endpoint for city/state-wide searches
          const searchParams = new URLSearchParams({ q: searchQuery });
          if (filters.categories?.length) searchParams.set('categories', filters.categories.join(','));
          if (filters.bookable) searchParams.set('bookable', 'true');
          res = await fetch(`/api/places/search?${searchParams.toString()}`, {
            signal: controller.signal,
          });
        } else {
          // Use the nearby endpoint for radius-based discovery
          const params = new URLSearchParams({
            lat: String(lat),
            lng: String(lng),
          });
          if (filters.radiusKm)                    params.set('radius_km',  String(filters.radiusKm));
          if (filters.categories?.length)           params.set('categories', filters.categories.join(','));
          if (filters.bookable)                     params.set('bookable',   'true');
          if (appendMode && state.totalLoaded > 0)  params.set('offset',     String(state.totalLoaded));

          res = await fetch(`/api/places/nearby?${params.toString()}`, {
            signal: controller.signal,
          });
        }

        if (!res.ok) {
          const body = (await res.json()) as ApiResponse;
          throw new Error(body.error ?? `HTTP ${res.status}`);
        }

        const { places, meta } = (await res.json()) as ApiResponse;

        startTransition(() => {
          setState((prev) => ({
            places:       appendMode ? [...prev.places, ...places] : places,
            isLoading:    false,
            isRefetching: false,
            error:        null,
            hasMeta:      true,
            hasMore:      meta.has_more,
            totalLoaded:  appendMode ? prev.totalLoaded + places.length : places.length,
          }));
        });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setState((prev) => ({
          ...prev,
          isLoading:    false,
          isRefetching: false,
          error:        (err as Error).message,
        }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lat, lng, filtersKey],
  );

  // Debounced re-fetch whenever lat/lng/filters change
  useEffect(() => {
    if (debounceId.current) clearTimeout(debounceId.current);
    debounceId.current = setTimeout(() => fetchPlaces(false), 300);
    return () => {
      if (debounceId.current) clearTimeout(debounceId.current);
      abortRef.current?.abort();
    };
  }, [fetchPlaces]);

  /** Optimistically toggle `is_saved` on a specific place */
  const toggleSaveOptimistic = useCallback((placeId: string) => {
    setState((prev) => ({
      ...prev,
      places: prev.places.map((p) =>
        p.id === placeId ? { ...p, is_saved: !p.is_saved } : p,
      ),
    }));
  }, []);

  const loadMore = useCallback(() => fetchPlaces(true), [fetchPlaces]);
  const refresh  = useCallback(() => fetchPlaces(false), [fetchPlaces]);

  return { ...state, refresh, loadMore, toggleSaveOptimistic };
}
