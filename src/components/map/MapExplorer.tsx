'use client';

import { useEffect, useMemo, useState } from 'react';
import type { PlaceCategory } from '@/types/database';
import { PLACE_CATEGORY_ICONS } from '@/lib/constants';

interface MapPlace {
  id: string;
  name: string;
  category: PlaceCategory | string;
  city: string;
  state: string;
  cuisine: string;
  rating: number;
  lat: number;
  lng: number;
}

const filterList = [
  { id: 'all', label: 'All places' },
  { id: 'cafe', label: 'Cafés', mark: '☕' },
  { id: 'restaurant', label: 'Food', mark: '✦' },
  { id: 'bar', label: 'Bars', mark: '🍻' },
] as const;

export default function MapExplorer() {
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<string>('all');
  const [allPlaces, setAllPlaces] = useState<MapPlace[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPlaces() {
      try {
        setIsLoading(true);
        const res = await fetch('/all_zomato_places.json');
        const data = await res.json();
        setAllPlaces(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Error loading places:', e);
      } finally {
        setIsLoading(false);
      }
    }
    loadPlaces();
  }, []);

  const cities = useMemo(() => {
    const s = new Set(allPlaces.map(p => p.city).filter(Boolean));
    return ['all', ...Array.from(s).sort()];
  }, [allPlaces]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPlaces.filter(p =>
      (category === 'all' || p.category === category) &&
      (city === 'all' || p.city === city) &&
      (!q || `${p.name} ${p.cuisine} ${p.city} ${p.state}`.toLowerCase().includes(q))
    ).slice(0, 300);
  }, [allPlaces, category, city, query]);

  const selected = visible.find(p => p.id === selectedId) || visible[0];

  const mapUrl = selected
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${(selected.lng - 0.02).toFixed(4)},${(selected.lat - 0.02).toFixed(4)},${(selected.lng + 0.02).toFixed(4)},${(selected.lat + 0.02).toFixed(4)}&layer=mapnik&marker=${selected.lat.toFixed(4)},${selected.lng.toFixed(4)}`
    : '';

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-label="Place categories" role="group" className="flex flex-wrap gap-2">
          {filterList.map(filter => (
            <button
              type="button"
              key={filter.id}
              aria-pressed={filter.id === category}
              onClick={() => { setCategory(filter.id); setSelectedId(null); }}
              className={`min-h-11 cursor-pointer rounded-lg border px-3 text-sm font-bold ${filter.id === category ? 'border-paper bg-paper text-ink' : 'border-[#424542] bg-[#161919] text-paper hover:border-coral'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="city-filter" className="sr-only">Filter by city</label>
          <select
            id="city-filter"
            value={city}
            onChange={(e) => { setCity(e.target.value); setSelectedId(null); }}
            className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm font-bold text-paper focus:outline-none focus:border-coral"
          >
            {cities.map(c => (
              <option key={c} value={c}>{c === 'all' ? 'All cities' : c}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-3 min-h-5 text-sm text-[#c4c6bd]">
        {isLoading ? 'Loading places…' : `${allPlaces.length} places across ${cities.length - 1} cities`}
      </p>

      <div className="mt-4 grid overflow-hidden rounded-2xl border border-[#363834] bg-[#141717] lg:grid-cols-[minmax(290px,355px)_minmax(0,1fr)]">
        <div className="min-w-0 lg:border-r lg:border-[#363834]">
          <div className="border-b border-[#343734] p-4">
            <label htmlFor="place-search" className="text-sm font-bold">Search places</label>
            <input
              id="place-search"
              type="search"
              value={query}
              onChange={event => { setQuery(event.target.value); setSelectedId(null); }}
              placeholder="Name, cuisine or city..."
              className="mt-2 min-h-11 w-full rounded-lg border border-[#52544f] bg-ink px-3 text-sm placeholder:text-[#a6aaa1]"
            />
          </div>
          <p className="px-4 pt-3 text-sm text-[#bfbfb7]">
            {isLoading ? 'Loading…' : `${visible.length} ${visible.length === 1 ? 'place' : 'places'}${visible.length >= 300 ? ' (showing first 300)' : ''}`}
          </p>
          <ul className="max-h-[310px] overflow-y-auto p-2 sm:max-h-[383px]">
            {visible.map(place => (
              <li key={place.id}>
                <button
                  type="button"
                  aria-pressed={selected?.id === place.id}
                  onClick={() => setSelectedId(place.id)}
                  className={`flex min-h-[58px] w-full cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-left ${selected?.id === place.id ? 'border-[#6e5147] bg-[#2a2421]' : 'border-transparent hover:bg-[#222626]'}`}
                >
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md font-mono text-lg text-ink bg-coral">
                    {PLACE_CATEGORY_ICONS[place.category as keyof typeof PLACE_CATEGORY_ICONS] || '📍'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold break-words">{place.name}</span>
                    <span className="block text-sm text-[#bcbeb3] truncate">{place.cuisine} · {place.city}, {place.state}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[#d0ccc4]">⭐ {place.rating}</span>
                </button>
              </li>
            ))}
            {!visible.length && !isLoading && (
              <li className="p-4 text-sm text-[#bcbeb3]">No matching places found.</li>
            )}
          </ul>
        </div>

        <div className="relative flex min-h-[355px] min-w-0 flex-col bg-[#282e26] lg:min-h-[520px]">
          {selected ? (
            <>
              <iframe
                key={selected.id}
                title={`Map showing ${selected.name}`}
                src={mapUrl}
                className="min-h-[310px] w-full flex-1 border-0 lg:min-h-[470px]"
                loading="lazy"
              />
              <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 border-t border-[#424642] bg-[#161919] px-3 text-sm">
                <span className="font-semibold truncate">{selected.name} — {selected.city}</span>
                <a
                  className="flex min-h-11 items-center gap-1 text-[#ff967e] hover:text-paper"
                  href={`https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lng}#map=16/${selected.lat}/${selected.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in OpenStreetMap ↗
                </a>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center p-6 text-sm text-[#bcbeb3]">
              Select a place from the list to view it on the map.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}