ForWanderlog — ForWanderlog is a hyper-local exploration, social travel, and booking platform.

Tech Stack: Next.js 14+ App Router · TypeScript · Tailwind CSS · Supabase (PostgreSQL + Auth + Realtime) · Mapbox GL JS.

Key files:
- Schema:  supabase/migrations/00001_init_schema.sql
- Types:   types/database.ts
- Supabase clients: src/lib/supabase/{client,server,middleware}.ts
- Auth guard: middleware.ts
- Constants & utils: src/lib/{constants,utils}.ts

Build iteratively in steps (see README.md roadmap). Keep components decoupled, one responsibility per file. All DB access must go through typed Supabase clients; never use raw fetch for Supabase tables.
