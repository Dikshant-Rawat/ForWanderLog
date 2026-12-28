'use client';

/**
 * VisitedCitiesMap — Mini map showing visited cities as pulsing dots.
 */
import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { VisitedCity } from '@/hooks/usePassport';

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? '';

interface VisitedCitiesMapProps {
  cities: VisitedCity[];
  className?: string;
}

// Approximate coordinates for major Indian cities
const cityCoords: Record<string, [number, number]> = {
  'delhi': [77.209, 28.6139],
  'new delhi': [77.209, 28.6139],
  'mumbai': [72.877, 19.076],
  'bangalore': [77.5946, 12.9716],
  'bengaluru': [77.5946, 12.9716],
  'hyderabad': [78.4867, 17.385],
  'chennai': [80.2707, 13.0827],
  'kolkata': [88.3639, 22.5726],
  'pune': [73.8567, 18.5204],
  'goa': [73.918, 15.2993],
  'jaipur': [75.7873, 26.9124],
  'agra': [78.0081, 27.1767],
  'lucknow': [80.9462, 26.8467],
  'chandigarh': [76.7794, 30.7333],
  'ahmedabad': [72.5714, 23.0225],
  'kochi': [76.3198, 9.9312],
  'srinagar': [74.7973, 34.0837],
  'udaipur': [73.7125, 24.5854],
  'rishikesh': [78.3107, 30.0869],
  'varanasi': [82.9739, 25.3176],
};

function getCityCoords(city: string): [number, number] | null {
  const key = city.toLowerCase().trim();
  return cityCoords[key] || null;
}

export default function VisitedCitiesMap({ cities, className = '' }: VisitedCitiesMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [78.9629, 20.5937], // India center
      zoom: 4,
      interactive: false, // Static map
      attributionControl: false,
    });

    map.on('load', () => {
      // Add atmospheric fog
      map.setFog({
        range: [0.8, 8],
        color: '#0F172A',
        'high-color': '#1E293B',
        'space-color': '#0F172A',
      });
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach(m => m.remove());
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Add markers for visited cities
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    cities.forEach((city) => {
      const coords = getCityCoords(city.city);
      if (!coords) return;

      const el = document.createElement('div');
      el.className = 'city-marker';
      el.style.cssText = `
        width: ${8 + Math.min(city.visit_count * 2, 16)}px;
        height: ${8 + Math.min(city.visit_count * 2, 16)}px;
        background: ${city.visit_count >= 5 ? '#F97316' : '#0EA5E9'};
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 0 10px ${city.visit_count >= 5 ? '#F97316' : '#0EA5E9'}80;
      `;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(coords)
        .setPopup(
          new mapboxgl.Popup({ offset: 15, closeButton: false }).setHTML(`
            <div style="color: #0F172A; font-family: Inter, sans-serif; padding: 4px;">
              <strong>${city.city}</strong><br/>
              <span style="font-size: 12px; color: #64748B;">
                ${city.visit_count} visits • ${city.unique_places} places
              </span>
            </div>
          `)
        )
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [cities]);

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-white/8 ${className}`}>
      <div ref={containerRef} className="w-full h-48" />
      <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-slate-950/80 backdrop-blur text-xs text-white/60">
        {cities.length} city{cities.length !== 1 ? 's' : ''} visited
      </div>
    </div>
  );
}