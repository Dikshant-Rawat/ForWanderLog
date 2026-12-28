/**
 * GET /api/places/search
 *
 * Search for places by city/state name. Returns all matching places
 * within the specified radius (or global if no radius given).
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

  // Global search by city/state - find all places matching the query
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .or(`name.ilike.%${searchQuery}%, city.ilike.%${searchQuery}%, state.ilike.%${searchQuery}%, country.ilike.%${searchQuery}%`)
    .eq('is_active', true)
    .not('name', 'is', null)
    .limit(limit);

  if (error) {
    console.error('[/api/places/search] error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }

  const places = (data ?? []) as PlaceCard[];

  // Filter by categories if provided
  const filtered = categories.length > 0
    ? places.filter((p) => categories.includes(p.category))
    : places;

  return NextResponse.json({
    places: filtered,
    query: searchQuery,
    total: filtered.length,
  });
}