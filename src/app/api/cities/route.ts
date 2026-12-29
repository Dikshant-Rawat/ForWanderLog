/**
 * GET /api/cities
 *
 * List all Indian states/cities from the Zomato dataset,
 * with counts of matched vs unmatched entries per city.
 * Also supports ?state=XX to filter by state.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const stateFilter = searchParams.get('state')?.trim();

  const supabase = await createSupabaseServer();

  // Fetch all Zomato places (name+city only)
  const { data: zomatoData, error: zErr } = await supabase
    .from('zomato_places')
    .select('city, restaurant_name')
    .order('city');

  if (zErr) {
    console.error('[/api/cities] zomato error:', zErr);
    return NextResponse.json({ error: 'Failed to load Zomato data' }, { status: 500 });
  }

  // Inline city→state mapping (from CSV processing)
  const cityStateMap: Record<string, string> = {
    'Agra': 'Uttar Pradesh', 'Ahmedabad': 'Gujarat', 'Ajmer': 'Rajasthan',
    'Alappuzha': 'Kerala', 'Aligarh': 'Uttar Pradesh', 'Allahabad': 'Uttar Pradesh',
    'Amravati': 'Maharashtra', 'Amritsar': 'Punjab', 'Asansol': 'West Bengal',
    'Aurangabad': 'Maharashtra', 'Bangalore': 'Karnataka', 'Bareilly': 'Uttar Pradesh',
    'Belgaum': 'Karnataka', 'Bhavnagar': 'Gujarat', 'Bhopal': 'Madhya Pradesh',
    'Bhubaneswar': 'Odisha', 'Chandigarh': 'Chandigarh (UT)', 'Chennai': 'Tamil Nadu',
    'Coimbatore': 'Tamil Nadu', 'Cuttack': 'Odisha', 'Delhi': 'Delhi',
    'Dhanbad': 'Jharkhand', 'Dehradun': 'Uttarakhand', 'Gaya': 'Bihar',
    'Guwahati': 'Assam', 'Hyderabad': 'Telangana', 'Indore': 'Madhya Pradesh',
    'Jabalpur': 'Madhya Pradesh', 'Jaipur': 'Rajasthan', 'Jalandhar': 'Punjab',
    'Jodhpur': 'Rajasthan', 'Kolkata': 'West Bengal', 'Kota': 'Rajasthan',
    'Kochi': 'Kerala', 'Lucknow': 'Uttar Pradesh', 'Ludhiana': 'Punjab',
    'Madurai': 'Tamil Nadu', 'Mangalore': 'Karnataka', 'Mysore': 'Karnataka',
    'NCR': 'Delhi', 'Pondicherry': 'Puducherry', 'Pune': 'Maharashtra',
    'Rajkot': 'Gujarat', 'Ranchi': 'Jharkhand', 'Surat': 'Gujarat',
    'Trichy': 'Tamil Nadu', 'Udaipur': 'Rajasthan', 'Vadodara': 'Gujarat',
    'Varanasi': 'Uttar Pradesh',
  };

  // Group by city and count restaurants
  // Cast data to a simple shape (city, restaurant_name) for processing
  const rows = (zomatoData ?? []) as Array<{ city?: string | null; restaurant_name?: string | null }>;
  const cityMap: Record<string, { state: string; count: number; restaurants: Set<string> }> = {};
  for (const row of rows) {
    const city = row?.city || 'Unknown';
    if (!cityMap[city]) {
      cityMap[city] = { state: cityStateMap[city] || 'Other', count: 0, restaurants: new Set() };
    }
    cityMap[city].count++;
    if (row?.restaurant_name) cityMap[city].restaurants.add(row.restaurant_name);
  }

  // Convert to sorted arrays
  const cityNames = Object.keys(cityMap).sort();
  const cities = cityNames.map(city => {
    const entry = cityMap[city];
    return {
      city,
      state: entry.state,
      count: entry.count,
      restaurants: [...entry.restaurants].sort(),
    };
  });

  // Client-side filter by state if requested
  const filtered = stateFilter
    ? cities.filter(c => c.state === stateFilter)
    : cities;

  return NextResponse.json({ cities: filtered });
}
