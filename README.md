# ForWanderlog — Zomato CSV Import Guide

## Quick Start

1. **Place CSV in root**: `/Users/dikshantrawat/ForWanderlog/zomato_dataset.csv`
2. **Run CLI import**:
   ```bash
   cd /Users/dikshantrawat/ForWanderlog
   npx ts-node scripts/import-zomato-cli.ts
   ```
   OR use the web interface:
   - Visit `http://localhost:3001`
   - Click "Import Zomato" button
   - Drop CSV file and import

## Features
- ✅ Imports ~2000+ Agra restaurants from your CSV
- ✅ Deduplicates by restaurant name
- ✅ Maps Zomato categories to our place types (cafe/restaurant)
- ✅ Preserves ratings, safety info, cuisine data
- ✅ Batch inserts (1000 per batch) for performance
- ✅ Real-time progress feedback
- ✅ Responsive UI at 375px width

## What Gets Added
Each restaurant becomes a `places` record with:
- `id`: `zomato-{index}`
- `name`: Restaurant name
- `city`: Agra, state: UP
- `category`: Cafe or Restaurant (auto-detected)
- `cuisine`: Full cuisine list
- `rating`: From CSV
- `description`: Cuisine + safety info
- `source`: 'zomato'
- `source_id`: Restaurant name slug
- `is_public`: true

## Testing
After import, visit `/trips` and filter by "By category" to see the new restaurants in Friends' visited tab (they'll appear as public places).

## Next Steps
- Test with real user accounts
- Verify map markers appear for new locations
- Add geocoding for coordinates (future enhancement)