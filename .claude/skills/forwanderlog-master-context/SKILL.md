---
name: forwanderlog-master-context
description: "ForWanderlog — master context, architecture, tech stack, and design specs for the hyper-local exploration, social travel, and booking platform."
---

# ForWanderlog — Master Context

## 1. Core Concept & Value Proposition
ForWanderlog bridges the gap between static travel guides (TripAdvisor) and rigid social apps. It empowers locals and travelers to map out hidden gems, indie cafes, local startups, restaurants, and sports/gaming spots, while fostering community through city-wide group chats for teammate matching and genuine peer reviews.

## 2. Tech Stack & Environment
- **Frontend:** Next.js (App Router, TypeScript, Tailwind CSS), Zustand for state management
- **Mapping:** Mapbox GL JS with custom category styling and PostGIS spatial queries (`ST_DWithin`)
- **Backend & Database:** Supabase (PostgreSQL, PostGIS spatial extensions, Row Level Security, Auth, Realtime WebSockets)
- **Environment:** macOS development workstation using pnpm

## 3. Feature Architecture & Pin Categories
- **Pin Categories:** Hidden Places, Independent Cafes & Working Spaces, Local Startups & Co-working Hubs, Restaurants & Street Food, Sports/Turf/Gaming Zones
- **Key Features:** Radius search, crowdsourced pin drops, city-wise LFG/Teampup chat rooms, multi-metric vibe ratings (crowd level, pocket-friendliness, work-friendliness), verified user profiles

## 4. Development Methodology
- Build and test iteratively feature-by-feature to prevent token limit overflows, code truncation, and layout collapses (especially regarding Mapbox container sizing and CSS imports)
- Keep components decoupled, one responsibility per file
- All DB access must go through typed Supabase clients; never use raw fetch for Supabase tables
- All DB access must go through typed Supabase clients; never use raw fetch for Supabase tables

## 5. Project Structure
- **Schema:** `supabase/migrations/00001_init_schema.sql`
- **Types:** `types/database.ts`
- **Supabase clients:** `src/lib/supabase/{client,server,middleware}.ts`
- **Auth guard:** `middleware.ts`
- **Constants & utils:** `src/lib/{constants,utils}.ts`
- **Store:** `src/store/useMapStore.ts`
- **Hooks:** `src/hooks/` (usePlaces, useBookings, useFriends, useActivityFeed, usePassport, useChat)
- **Components:** `src/components/` (map, place, social, passport, chat, booking, ui)

## 6. Build Steps (Roadmap)
- Step 1: Foundation (schema, types, clients, auth guard) ✅
- Step 2: Explore Map (Mapbox, filters, geolocation) ✅
- Step 3: Social Graph & Activity Feed ✅
- Step 4: Been-There Passport (XP, levels, visited cities) ✅
- Step 5: Realtime Chat & LFG ✅
- Step 6: Booking Engine (slot picker, confirmation, detail page)
- Step 7: Admin / Moderation
- Step 8: Mobile (React Native or Expo)

## 7. Design System
- **Colors:** Sky Blue (#0EA5E9) + Orange CTA (#F97316)
- **Typography:** Inter (300, 400, 500, 600, 700)
- **Style:** Dark Mode OLED + Glassmorphism
- **Icons:** Heroicons SVG (no emoji)
- **Accessibility:** WCAG AA compliant, keyboard navigation, focus states