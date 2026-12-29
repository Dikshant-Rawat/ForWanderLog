import { readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
// We'll use the anon key or service role key provided in the environment
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const cityStateMap = JSON.parse(readFileSync('./public/city_state_map.json', 'utf8'));

// Helper to parse CSV simply without external modules
function parseCSV(text: string) {
  const lines = text.split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    // Simple split (note: handles basic columns)
    const values = line.split(',');
    if (values.length >= headers.length) {
      const obj: any = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx]?.trim() || '';
      });
      rows.push(obj);
    }
  }
  return rows;
}

async function importAll() {
  console.log('Reading Zomato CSV dataset...');
  const csvText = readFileSync('./zomato_dataset.csv', 'utf8');
  const records = parseCSV(csvText);
  console.log(`Parsed ${records.length} total restaurants across India.`);

  let insertedCount = 0;
  // Process in batches of 100
  for (let i = 0; i < records.length; i += 100) {
    const batch = records.slice(i, i + 100).map((r, idx) => {
      const cityName = r['Location'] || 'Delhi';
      const stateName = cityStateMap[cityName] || 'India';
      const name = r['Restaurant Name'] || `Place ${i + idx}`;
      const cuisine = r['Cuisine'] || 'North Indian';
      const rating = parseFloat(r['Rating']) || 4.0;

      // Categorize based on cuisine
      let cat = 'restaurant';
      const lowerCuisine = cuisine.toLowerCase();
      if (lowerCuisine.includes('cafe') || lowerCuisine.includes('bakery') || lowerCuisine.includes('dessert') || lowerCuisine.includes('beverage')) {
        cat = 'cafe';
      } else if (lowerCuisine.includes('bar') || lowerCuisine.includes('pub') || lowerCuisine.includes('beer')) {
        cat = 'bar';
      }

      return {
        name,
        slug: `${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${i}-${idx}`,
        category: cat,
        address: `${name}, ${cityName}`,
        city: cityName,
        state: stateName,
        country: 'IN',
        cuisine,
        avg_rating: rating,
        rating: rating,
        description: `${cuisine} spot in ${cityName}.`,
        location: 'POINT(77.222 28.608)', // Default coordinate placeholder per city
        is_active: true,
        source: 'zomato'
      };
    });

    const { error } = await supabase.from('places').insert(batch);
    if (error) {
      console.error(`Batch ${i} error:`, error.message);
    } else {
      insertedCount += batch.length;
      console.log(`Imported batch ${i} to ${i + batch.length} (Total: ${insertedCount})`);
    }
  }
  console.log('Import complete!');
}

importAll().catch(console.error);
