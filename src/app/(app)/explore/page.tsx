'use client';

/**
 * /explore — Full-screen map + places discovery.
 *
 * Layout:
 *  • Full-bleed Mapbox map with custom category markers
 *  • Floating filter bar (top)
 *  • Slide-out place detail card (bottom on mobile, right on desktop)
 *
 * Data flow:
 *  1. User moves map → updates Zustand viewport → triggers usePlaces refetch
 *  2. usePlaces calls /api/places/nearby → PostGIS ST_DWithin
 *  3. ExploreMap renders custom SVG markers
 *  4. Marker click → opens PlaceDetailCard
 */

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';

import { useMapStore } from '@/store/useMapStore';
import { usePlaces } from '@/hooks/usePlaces';
import FilterBar from '@/components/map/FilterBar';
import PlaceDetailCard from '@/components/place/PlaceDetailCard';
import BookingFlow from '@/components/booking/BookingFlow';
import { supabase } from '@/lib/supabase/client';

// Lazy-load Mapbox component (it references `window`)
const ExploreMap = dynamic(() => import('@/components/map/ExploreMap'), { ssr: false });

// ─────────────────────────────────────────────────────────────
export default function ExplorePage() {
  const {
    viewport,
    filters,
    selectedPlace,
    isDetailOpen,
    userLocation,
    setViewport,
    setFilters,
    toggleCategory,
    clearFilters,
    selectPlace,
    closeDetail,
    setUserLocation,
  } = useMapStore();

  // Booking states
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Fetch places based on viewport + filters
  const { places, isLoading, totalLoaded, toggleSaveOptimistic, refresh } = usePlaces(
    viewport.lat,
    viewport.lng,
    {
      radiusKm:   filters.radiusKm,
      categories: filters.categories,
      search:     filters.search,
      bookable:   filters.bookable,
    },
  );

  // ── Request user geolocation on mount ────────────────────────
  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        // Centre map on user location on first load
        setViewport({ lat: latitude, lng: longitude, zoom: 14 });
      },
      (err) => {
        console.warn('[geolocation] denied or unavailable:', err);
        // Fallback to default (Delhi) already set in store
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  }, [setUserLocation, setViewport]);

  // ── Handlers ──────────────────────────────────────────────────

  const handleMapMove = useCallback(
    (lat: number, lng: number, zoom: number) => {
      setViewport({ lat, lng, zoom });
    },
    [setViewport],
  );

  const handlePlaceSelect = useCallback(
    (place: typeof places[0]) => {
      selectPlace(place);
    },
    [selectPlace],
  );

  const handleSaveToggle = useCallback(
    async (placeId: string) => {
      // Optimistically flip UI
      toggleSaveOptimistic(placeId);

      const place = places.find((p) => p.id === placeId);
      if (!place) return;

      try {
        if (place.is_saved) {
          // Remove save
          const { error } = await supabase
            .from('place_saves')
            .delete()
            .eq('place_id', placeId);
          if (error) throw error;
        } else {
          // Insert save
          const { data: user } = await supabase.auth.getUser();
          if (!user.user) throw new Error('Not authenticated');

          const { error } = await supabase
            .from('place_saves')
            .insert({ user_id: user.user.id, place_id: placeId } as never);
          if (error) throw error;
        }
      } catch (err) {
        console.error('[save toggle]', err);
        // Revert optimistic update on error
        toggleSaveOptimistic(placeId);
        alert('Failed to update saved places.');
      }
    },
    [places, toggleSaveOptimistic],
  );

  const handleCheckIn = useCallback(
    async (placeId: string) => {
      try {
        const { data: user } = await supabase.auth.getUser();
        if (!user.user) {
          alert('Please log in to check in.');
          return;
        }

        const { error } = await supabase.from('user_visits').insert({
          user_id:  user.user.id,
          place_id: placeId,
        } as never);

        if (error) throw error;

        // Refetch places to reflect new visited status
        refresh();
        alert('Check-in successful! +10 XP');
      } catch (err) {
        console.error('[check-in]', err);
        alert('Failed to check in. Try again.');
      }
    },
    [refresh],
  );

  const handleBookNow = useCallback((placeId: string) => {
    setIsBookingOpen(true);
  }, []);

  const handleBookingClose = useCallback(() => {
    setIsBookingOpen(false);
  }, []);

  const handleBookingComplete = useCallback(() => {
    setIsBookingOpen(false);
    closeDetail();
  }, [closeDetail]);

  // ── Render ────────────────────────────────────────────────────

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950">
      {/* Map canvas (full viewport) */}
      <ExploreMap
        places={places}
        selectedPlaceId={selectedPlace?.id ?? null}
        userLocation={userLocation}
        onPlaceSelect={handlePlaceSelect}
        onMapMove={handleMapMove}
      />

      {/* Filter bar (floats on top) */}
      <FilterBar
        activeCategories={filters.categories}
        search={filters.search}
        radiusKm={filters.radiusKm}
        bookable={filters.bookable}
        totalResults={totalLoaded}
        isLoading={isLoading}
        onToggleCategory={toggleCategory}
        onSearchChange={(val) => setFilters({ search: val })}
        onRadiusChange={(km) => setFilters({ radiusKm: km })}
        onBookableToggle={() => setFilters({ bookable: !filters.bookable })}
        onClearAll={clearFilters}
      />

      {/* Place detail slide-out panel */}
      <PlaceDetailCard
        place={selectedPlace}
        isOpen={isDetailOpen}
        onClose={closeDetail}
        onSaveToggle={handleSaveToggle}
        onCheckIn={handleCheckIn}
        onBookNow={handleBookNow}
      />

      {/* Booking flow modal */}
      {isBookingOpen && selectedPlace && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 rounded-t-2xl md:rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h2 className="text-lg font-semibold text-white">Book {selectedPlace.name}</h2>
              <button
                onClick={handleBookingClose}
                className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/8"
              >
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <BookingFlow
              place={selectedPlace}
              isOpen
              onClose={handleBookingClose}
              onBookingClose={handleBookingClose}
              onBookingComplete={handleBookingComplete}
            />
          </div>
        </div>
      )}
    </div>
  );
}
