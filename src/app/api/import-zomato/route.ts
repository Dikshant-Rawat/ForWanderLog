// API route for Zomato CSV import
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabase/server';
import { nanoid } from 'nanoid';

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServer();
  const formData = await request.formData();
  const csvFile = formData.get('csv') as File;

  if (!csvFile) {
    return NextResponse.json({ error: 'No CSV file provided' }, { status: 400 });
  }

  const csvText = await csvFile.text();
  const lines = csvText.split('\n').filter((l: string) => l.trim());
  if (lines.length === 0) {
    return NextResponse.json({ error: 'Empty CSV file' }, { status: 400 });
  }

  const headers = lines[0].split(',').map((h: string) => h.trim());
  const records: any[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const obj: any = {};
    headers.forEach((h: string, idx: number) => {
      obj[h] = values[idx]?.trim() || '';
    });
    if (obj['Restaurant Name']) {
      records.push(obj);
    }
  }

  const categoryMap: Record<string, string> = {
    'Bakery, Fast Food, Pizza, Sandwich, Burger': 'cafe',
    'North Indian, Mughlai, Rolls, Burger, Momos': 'restaurant',
  };

  const processed = records.map((r: any, idx: number) => ({
    id: `zomato-${nanoid(8)}`,
    name: r['Restaurant Name']?.trim() || `Restaurant ${idx + 1}`,
    slug: (r['Restaurant Name']?.toLowerCase().replace(/[^a-z0-9]/g, '-') || `zomato-${idx}`) + `-${nanoid(4)}`,
    address: `${r['Restaurant Name']}, Agra`,
    city: 'Agra',
    state: 'UP',
    country: 'India',
    category: categoryMap[Object.keys(r).find((key: string) => r[key]?.includes(',')) || ''] || 'restaurant',
    cuisine: r.Cuisine?.trim() || '',
    avg_rating: r.Rating ? parseFloat(r.Rating) : 4,
    rating: r.Rating ? parseFloat(r.Rating) : 4,
    description: `${r.Cuisine || ''} restaurant in Agra. ${r['Safety Measure'] || ''}`.trim(),
    location: `POINT(78.0081 27.1767)`, // PostGIS point geography format for Agra
    is_public: true,
    source: 'zomato',
    source_id: r['Restaurant Name']?.toLowerCase().replace(/[^a-z0-9]/g, '-') || `zomato-${idx}`,
  }));

  const { data: existing } = await supabase
    .from('places')
    .select('source_id')
    .in('source_id', processed.map((p: any) => p.source_id));
  const existingIds = new Set((existing ?? []).map((p: any) => p.source_id));
  const toInsert = processed.filter((p: any) => !existingIds.has(p.source_id));

  const { error } = await supabase
    .from('places')
    .insert(toInsert as any);

  if (error) {
    console.error('Insert error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { count } = await supabase
    .from('places')
    .select('*', { count: 'exact', head: true });

  return NextResponse.json({
    success: true,
    count: toInsert.length,
    total: count || 0,
    inserted: toInsert.length,
    existing: existingIds.size,
  });
}