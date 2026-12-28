/**
 * useMapStore — Zustand slice for the Explore map viewport & filters.
 *
 * Kept deliberately flat so React components can subscribe to
 * only the slice they need without causing cascading re-renders.
 */
'use client';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { PlaceCard, PlaceCategory } from '@/types/database';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, NEARBY_RADIUS_KM } from '@/lib/constants';

// ─── Viewport ─────────────────────────────────────────────────

export interface MapViewport {
  lng:   number;
  lat:   number;
  zoom:  number;
}

// ─── Filters ──────────────────────────────────────────────────

export interface MapFilters {
  categories: PlaceCategory[];
  search:     string;
  radiusKm:   number;
  bookable:   boolean;
}

// ─── Store shape ──────────────────────────────────────────────

interface MapStore {
  viewport:         MapViewport;
  filters:          MapFilters;
  selectedPlace:    PlaceCard | null;
  isDetailOpen:     boolean;
  isFilterPanelOpen: boolean;
  userLocation:     { lat: number; lng: number } | null;

  // Actions
  setViewport:         (vp: Partial<MapViewport>) => void;
  setFilters:          (f: Partial<MapFilters>) => void;
  toggleCategory:      (cat: PlaceCategory) => void;
  clearFilters:        () => void;
  selectPlace:         (place: PlaceCard | null) => void;
  closeDetail:         () => void;
  setUserLocation:     (loc: { lat: number; lng: number } | null) => void;
  toggleFilterPanel:   () => void;
}

const DEFAULT_FILTERS: MapFilters = {
  categories: [],
  search:     '',
  radiusKm:   NEARBY_RADIUS_KM,
  bookable:   false,
};

// ─── Store ────────────────────────────────────────────────────

export const useMapStore = create<MapStore>()(
  devtools(
    (set) => ({
      viewport: {
        lng:  DEFAULT_MAP_CENTER[0],
        lat:  DEFAULT_MAP_CENTER[1],
        zoom: DEFAULT_MAP_ZOOM,
      },
      filters:           { ...DEFAULT_FILTERS },
      selectedPlace:     null,
      isDetailOpen:      false,
      isFilterPanelOpen: false,
      userLocation:      null,

      setViewport: (vp) =>
        set((s) => ({ viewport: { ...s.viewport, ...vp } }), false, 'setViewport'),

      setFilters: (f) =>
        set((s) => ({ filters: { ...s.filters, ...f } }), false, 'setFilters'),

      toggleCategory: (cat) =>
        set(
          (s) => ({
            filters: {
              ...s.filters,
              categories: s.filters.categories.includes(cat)
                ? s.filters.categories.filter((c) => c !== cat)
                : [...s.filters.categories, cat],
            },
          }),
          false,
          'toggleCategory',
        ),

      clearFilters: () =>
        set({ filters: { ...DEFAULT_FILTERS } }, false, 'clearFilters'),

      selectPlace: (place) =>
        set({ selectedPlace: place, isDetailOpen: place !== null }, false, 'selectPlace'),

      closeDetail: () =>
        set({ selectedPlace: null, isDetailOpen: false }, false, 'closeDetail'),

      setUserLocation: (loc) =>
        set({ userLocation: loc }, false, 'setUserLocation'),

      toggleFilterPanel: () =>
        set((s) => ({ isFilterPanelOpen: !s.isFilterPanelOpen }), false, 'toggleFilterPanel'),
    }),
    { name: 'MapStore' },
  ),
);
