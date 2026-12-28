# ForWanderlog — Master Context & Project Reference

## 1. Core Concept & Value Proposition
ForWanderlog bridges the gap between static travel guides and rigid social apps. It empowers locals and travelers to map out hidden gems, indie cafes, startups, restaurants, and sports/gaming spots, while fostering community through city-wide group chats for teammate matching and genuine peer reviews.

## 2. Tech Stack & Environment
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **State Management:** Zustand
- **Mapping:** Mapbox GL JS with custom category markers and PostGIS spatial queries (`ST_DWithin`)
- **Backend & Database:** Supabase (PostgreSQL, PostGIS extensions, RLS, Auth, Realtime WebSockets)
- **Environment:** macOS, pnpm

## 3. Project Architecture
- **Schema:** `supabase/migrations/00001_init_schema.sql` (and subsequent RPC migrations)
- **Types:** `types/database.ts` (Single source of truth)
- **Supabase clients:** `src/lib/supabase/{client,server,middleware}.ts`
- **Constants & Utils:** `src/lib/{constants,utils}.ts`
- **Store:** `src/store/useMapStore.ts`
- **Hooks:** `src/hooks/` (usePlaces, useBookings, useFriends, etc.)
- **Components:** `src/components/` (decoupled, one responsibility per file)

## 4. Design System
- **Style:** Dark Mode OLED + Glassmorphism
- **Colors:** Sky Blue (`#0EA5E9`), Orange CTA (`#F97316`)
- **Typography:** Inter
- **Icons:** Heroicons SVG only

## 5. Build Roadmap (Current Status)
- Step 1: Foundation ✅
- Step 2: Explore Map ✅
- Step 3: Social Graph & Activity Feed ✅
- Step 4: Been-There Passport ✅
- Step 5: Realtime Chat & LFG ✅
- **Step 6: Booking Engine (Current Phase)**
- Step 7: Admin / Moderation
- Step 8: Mobile (React Native/Expo)

## 6. Development Rules
- Build and test iteratively to avoid token limits/truncation.
- Keep components decoupled.
- **Strict DB rule:** All DB access must go through typed Supabase clients via the `Database` interface; never use raw fetch for Supabase tables.
