/**
 * GET /api/places/search
 *
 * Search for places by city/state name. Returns all matching places
 * within the specified radius (or global if no radius given).
 * Now includes Zomato-sourced entries (name + city only, no coordinates).
 */

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabase/server';
import type { Database } from '../../../../../types/database';
import type { PlaceCard } from '../../../../../types/database';

const DEFAULT_RADIUS_KM = 50;
const DEFAULT_LIMIT = 100;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const searchQuery = searchParams.get('q')?.trim();
  if (!searchQuery) {
    return NextResponse.json({ error: 'Search query `q` is required' }, { status: 400 });
  }

  const rawCategories = searchParams.get('categories');
  const categories: string[] = rawCategories
    ? rawCategories.split(',').map((c) => c.trim())
    : [];

  const bookableOnly = searchParams.get('bookable') === 'true';
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '100', 10), 200);

  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  // --- 1. Existing places from Supabase (by city/state name) ---
  const { data: supaPlaces, error: supaErr } = await supabase
    .from('places')
    .select('*')
    .or(`city.ilike.%${searchQuery}%, state.ilike.%${searchQuery}%`)
    .eq('is_active', true)
    .not('name', 'is', null)
    .limit(limit);

  if (supaErr) {
    console.error('[/api/places/search] supabase error:', supaErr);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }

  const existingPlaces = (supaPlaces ?? []) as PlaceCard[];

  // --- 2. Zomato-sourced entries (name + city only) ---
  const { data: zomatoPlaces, error: zErr } = await supabase
    .from('zomato_places')
    .select('*')
    .or(`restaurant_name.ilike.%${searchQuery}%, city.ilike.%${searchQuery}%`)
    .eq('source', 'zomato')
    .limit(limit);

  if (zErr) {
    console.error('[/api/places/search] zomato error:', zErr);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }

  const zomatoEntries = (zomatoPlaces ?? []) as any[]; // no PostGIS coords; will list per city

  // --- 3. Combine: mark existing as geo-referenced, zomato as unmatched list ---
  // Transform existing places into a display form
  const transformedExisting = existingPlaces.map(p => ({
    ...p,
    _source: 'supabase',
    _matched: true,  // these have PostGIS coords
  }));

  // Transform Zomato entries: no coords, will appear in "Location not mapped" per city
  const transformedZomato = zomatoEntries.map(e => ({
    restaurant_name: e.restaurant_name,
    city: e.city,
    state: e.state,
    cuisine: e.cuisine || '',
    rating: e.rating,
    price_range: e.price_range || '',
    _source: 'zomato',
    _matched: false,  // no coordinates — appears in city-wise list
  }));

  // --- 4. Merge and filter by categories if provided ---
  const allPlaces = [
    ...transformedExisting,
    ...transformedZomato,
  ];

  // Filter by categories if provided (only existing places have categories;
  // Zomato entries have no category so they are always kept in the list)
  const filtered = categories.length > 0
    ? allPlaces.filter(
        (p) =>
          p._source !== 'supabase' ||
          categories.includes((p as { category: string }).category),
      )
    : allPlaces;

  return NextResponse.json({
    places: filtered,
    query: searchQuery,
    total: filtered.length,
    zomatoTotal: transformedZomato.length,
    existingTotal: transformedExisting.length,
  });
}
