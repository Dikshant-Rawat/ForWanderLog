'use client';

/**
 * ExploreMap — Full-screen Mapbox GL JS wrapper.
 * PRODUCTION-READY with robust error handling and proper lifecycle management.
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

import type { PlaceCard } from '../../../types/database';
import { buildMarkerElement, MARKER_CONFIG } from './markerConfig';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '@/lib/constants';

// ─── types ────────────────────────────────────────────────────

interface ExploreMapProps {
  places:          PlaceCard[];
  selectedPlaceId: string | null;
  userLocation:    { lat: number; lng: number } | null;
  onPlaceSelect:   (place: PlaceCard) => void;
  onMapMove:       (lat: number, lng: number, zoom: number) => void;
  className?:      string;
}

// ─── Mapbox token validation ──────────────────────────────────
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

if (typeof window !== 'undefined' && !MAPBOX_TOKEN) {
  console.error('[ExploreMap] NEXT_PUBLIC_MAPBOX_TOKEN is not set in .env.local');
}

// ─── component ────────────────────────────────────────────────

export default function ExploreMap({
  places,
  selectedPlaceId,
  userLocation,
  onPlaceSelect,
  onMapMove,
  className = '',
}: ExploreMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, { marker: mapboxgl.Marker; el: HTMLElement }>>(new Map());
  const prevSelected = useRef<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const initializingRef = useRef(false);

  // ── Initialize map once ───────────────────────────────────────
  useEffect(() => {
    // Guard: already initialized or currently initializing
    if (mapRef.current || initializingRef.current) return;

    // Guard: container not ready
    if (!containerRef.current) return;

    // Guard: no token
    if (!MAPBOX_TOKEN) {
      setMapError('Mapbox token not configured');
      return;
    }

    initializingRef.current = true;

    try {
      // Set token globally
      mapboxgl.accessToken = MAPBOX_TOKEN;

      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: DEFAULT_MAP_CENTER as [number, number],
        zoom: DEFAULT_MAP_ZOOM,
        minZoom: 8,
        maxZoom: 19,
        dragPan: true,
        scrollZoom: { around: 'center' },
        attributionControl: false,
        pitchWithRotate: false,
        touchZoomRotate: true,
      });

      // Attribution
      map.addControl(
        new mapboxgl.AttributionControl({ compact: true }),
        'bottom-left'
      );

      // Navigation controls
      map.addControl(
        new mapboxgl.NavigationControl({ showCompass: false }),
        'bottom-right'
      );

      // Viewport tracking
      map.on('moveend', () => {
        const { lat, lng } = map.getCenter();
        onMapMove(lat, lng, map.getZoom());
      });

      // Map load event
      map.on('load', () => {
        setIsMapLoaded(true);

        // Add user location source
        map.addSource('user-location', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        // Pulse ring
        map.addLayer({
          id: 'user-location-pulse',
          type: 'circle',
          source: 'user-location',
          paint: {
            'circle-radius': 18,
            'circle-color': '#0EA5E9',
            'circle-opacity': 0.15,
            'circle-stroke-width': 0,
          },
        });

        // Dot
        map.addLayer({
          id: 'user-location-dot',
          type: 'circle',
          source: 'user-location',
          paint: {
            'circle-radius': 7,
            'circle-color': '#0EA5E9',
            'circle-opacity': 1,
            'circle-stroke-color': '#FFFFFF',
            'circle-stroke-width': 2.5,
          },
        });
      });

      // Error handling
      map.on('error', (e) => {
        console.error('[ExploreMap] Mapbox error:', e);
        setMapError('Map failed to load');
      });

      mapRef.current = map;
      initializingRef.current = false;

    } catch (err) {
      console.error('[ExploreMap] Initialization error:', err);
      setMapError('Map initialization failed');
      initializingRef.current = false;
    }

    // Cleanup on unmount
    return () => {
      if (mapRef.current) {
        markersRef.current.forEach(({ marker }) => marker.remove());
        markersRef.current.clear();
        mapRef.current.remove();
        mapRef.current = null;
      }
      initializingRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Sync user location ────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded) return;

    const source = map.getSource('user-location') as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;

    if (userLocation) {
      source.setData({
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [userLocation.lng, userLocation.lat] },
          properties: {},
        }],
      });
    } else {
      source.setData({ type: 'FeatureCollection', features: [] });
    }
  }, [userLocation, isMapLoaded]);

  // ── Sync markers ──────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded) return;

    const incoming = new Set(places.map((p) => p.id));

    // Remove stale markers
    markersRef.current.forEach(({ marker }, id) => {
      if (!incoming.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    // Add or update markers
    places.forEach((place) => {
      const isSelected = place.id === selectedPlaceId;
      const visited = place.user_has_visited ?? false;

      if (markersRef.current.has(place.id)) {
        // Update existing marker styles
        const { el } = markersRef.current.get(place.id)!;
        const cfg = MARKER_CONFIG[place.category];
        el.style.zIndex = String(isSelected ? 999 : (cfg?.zIndex ?? 20));
        el.style.transform = isSelected ? 'scale(1.35)' : 'scale(1)';
        el.style.filter = isSelected
          ? `drop-shadow(0 0 10px ${cfg?.fill ?? '#fff'})`
          : 'none';
        return;
      }

      // Create new marker
      const el = buildMarkerElement(place.category, { selected: isSelected, visited });

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onPlaceSelect(place);
      });

      el.addEventListener('mouseenter', () => {
        if (place.id !== selectedPlaceId) {
          const cfg = MARKER_CONFIG[place.category];
          el.style.transform = 'scale(1.15)';
          el.style.filter = `drop-shadow(0 0 6px ${cfg?.fill ?? '#fff'})`;
        }
      });

      el.addEventListener('mouseleave', () => {
        if (place.id !== selectedPlaceId) {
          el.style.transform = 'scale(1)';
          el.style.filter = 'none';
        }
      });

      const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([place.lng, place.lat])
        .addTo(map);

      markersRef.current.set(place.id, { marker, el });
    });
  }, [places, selectedPlaceId, onPlaceSelect, isMapLoaded]);

  // ── Fly to selected place ─────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded || !selectedPlaceId) return;

    const place = places.find((p) => p.id === selectedPlaceId);
    if (!place) return;

    if (prevSelected.current === selectedPlaceId) return;
    prevSelected.current = selectedPlaceId;

    map.flyTo({
      center: [place.lng, place.lat],
      zoom: Math.max(map.getZoom(), 15),
      offset: [0, 120],
      duration: 600,
      essential: true,
    });
  }, [selectedPlaceId, places, isMapLoaded]);

  // ── Fly to user location ──────────────────────────────────────
  const flyToUser = useCallback(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded || !userLocation) return;

    map.flyTo({
      center: [userLocation.lng, userLocation.lat],
      zoom: 14,
      duration: 800,
      essential: true,
    });
  }, [userLocation, isMapLoaded]);

  // ── Error state ───────────────────────────────────────────────
  if (mapError) {
    return (
      <div className={`relative w-full h-full flex items-center justify-center bg-slate-900 ${className}`}>
        <div className="text-center p-8">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Map Error</h3>
          <p className="text-sm text-white/60 max-w-xs">{mapError}</p>
          {!MAPBOX_TOKEN && (
            <p className="text-xs text-amber-400 mt-4">
              Add NEXT_PUBLIC_MAPBOX_TOKEN to .env.local
            </p>
          )}
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Map container with explicit sizing */}
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full"
        style={{ minHeight: '400px' }}
      />

      {/* Loading indicator */}
      {!isMapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm z-50">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-white/60">Loading map...</p>
          </div>
        </div>
      )}

      {/* Locate button */}
      {isMapLoaded && userLocation && (
        <button
          onClick={flyToUser}
          aria-label="Center map on my location"
          className="absolute bottom-24 right-4 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(15,23,42,0.85)] backdrop-blur-md border border-white/10 text-white shadow-lg hover:bg-[rgba(14,165,233,0.25)] hover:border-sky-500/50 transition-all duration-200 cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="3" stroke="#0EA5E9" strokeWidth="1.5" />
            <path d="M10 2v3M10 15v3M2 10h3M15 10h3" stroke="#0EA5E9" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      )}

      {/* Mapbox UI styling */}
      <style jsx global>{`
        .mapboxgl-canvas {
          width: 100% !important;
          height: 100% !important;
        }
        .mapboxgl-ctrl-bottom-left {
          bottom: 4px;
          left: 60px;
        }
        .mapboxgl-ctrl-bottom-right {
          bottom: 90px;
          right: 12px;
        }
        .mapboxgl-ctrl-group {
          background: rgba(15,23,42,0.85) !important;
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.08) !important;
          border-radius: 10px !important;
        }
        .mapboxgl-ctrl-group button {
          background: transparent !important;
          border-bottom: 1px solid rgba(255,255,255,0.08) !important;
        }
        .mapboxgl-ctrl-group button:last-child {
          border-bottom: none !important;
        }
        .mapboxgl-ctrl-icon {
          filter: invert(1) opacity(0.7);
        }
        .mapboxgl-ctrl-icon:hover {
          filter: invert(1) opacity(1);
        }
        .mapboxgl-canvas-container {
          height: 100% !important;
        }
      `}</style>
    </div>
  );
}
