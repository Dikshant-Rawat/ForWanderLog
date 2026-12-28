/**
 * ForWanderlog — Project Roadmap & Architecture Notes
 * ======================================================
 * Tech Stack: Next.js 14+ (App Router) · Supabase · Mapbox GL JS · Tailwind CSS
 *
 * STEP 1 ✅ Foundation (current)
 * ───────────────────────────────────────────────────────────────────────────────
 * - supabase/migrations/00001_init_schema.sql  — Full DB schema with RLS & triggers
 * - types/database.ts                          — TypeScript types for all tables
 * - src/lib/supabase/{client,server,middleware} — Supabase client setup
 * - src/lib/{constants,utils}                  — Shared utilities
 * - middleware.ts                               — Auth guard
 *
 * STEP 2  Explore Map (next)
 * ───────────────────────────────────────────────────────────────────────────────
 * - src/app/(app)/explore/page.tsx             — Map + filter sidebar
 * - src/components/map/ExploreMap.tsx          — Mapbox GL wrapper
 * - src/app/api/places/nearby/route.ts         — ST_DWithin geospatial query
 * - src/hooks/usePlaces.ts                     — SWR / React Query map data
 *
 * STEP 3  Social Graph & Feed
 * STEP 4  Been-There Passport (gamification)
 * STEP 5  Realtime Chat & LFG
 * STEP 6  Booking Engine
 * STEP 7  Admin / Moderation
 * STEP 8  Mobile (React Native or Expo)
 */

# ForWanderlog

> A hyper-local exploration, social travel, and booking ecosystem.

## Getting Started

```bash
# 1. Install deps
pnpm install

# 2. Copy env vars
cp .env.example .env.local
# Fill NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_MAPBOX_TOKEN

# 3. Push schema to Supabase
supabase db push

# 4. Start dev server
pnpm dev
```

## Architecture

See [FOLDER_STRUCTURE.md](./FOLDER_STRUCTURE.md) for the full project layout.
