ForWanderlog/
├── supabase/
│   ├── migrations/
│   │   └── 00001_init_schema.sql        # ✅ Core schema (Step 1)
│   ├── seed.sql                          # (Step 2) dev seed data
│   └── config.toml                       # Supabase local dev config
│
├── types/
│   └── database.ts                       # ✅ All DB types (Step 1)
│
├── src/
│   ├── app/                              # Next.js App Router
│   │   ├── layout.tsx                    # Root layout (fonts, providers)
│   │   ├── page.tsx                      # Landing / home
│   │   │
│   │   ├── (auth)/                       # Route group — no shared layout chrome
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   │
│   │   ├── (app)/                        # Route group — authenticated shell
│   │   │   ├── layout.tsx                # App shell: sidebar + nav
│   │   │   ├── explore/
│   │   │   │   ├── page.tsx              # Map + discovery feed
│   │   │   │   └── [placeSlug]/
│   │   │   │       └── page.tsx          # Place detail page
│   │   │   ├── feed/
│   │   │   │   └── page.tsx              # Social activity feed
│   │   │   ├── passport/
│   │   │   │   └── page.tsx              # Gamified "Been-There" profile
│   │   │   ├── profile/
│   │   │   │   └── [username]/page.tsx   # Public user profile
│   │   │   ├── chat/
│   │   │   │   ├── page.tsx              # Room list
│   │   │   │   └── [roomSlug]/page.tsx   # Room detail + realtime
│   │   │   ├── bookings/
│   │   │   │   ├── page.tsx              # My bookings
│   │   │   │   └── [bookingId]/page.tsx  # Booking detail
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   │
│   │   └── api/                          # Route Handlers (Next.js API)
│   │       ├── places/
│   │       │   └── nearby/route.ts       # Geospatial query endpoint
│   │       ├── bookings/
│   │       │   └── route.ts
│   │       └── webhooks/
│   │           └── supabase/route.ts     # DB webhook receiver
│   │
│   ├── components/
│   │   ├── ui/                           # Primitives: Button, Input, Modal …
│   │   ├── map/
│   │   │   ├── ExploreMap.tsx            # Mapbox GL wrapper
│   │   │   ├── PlaceMarker.tsx
│   │   │   └── MapControls.tsx
│   │   ├── place/
│   │   │   ├── PlaceCard.tsx
│   │   │   ├── PlaceDetail.tsx
│   │   │   ├── ReviewForm.tsx
│   │   │   └── VibeRatingBar.tsx
│   │   ├── social/
│   │   │   ├── ActivityFeedItem.tsx
│   │   │   ├── FriendButton.tsx
│   │   │   └── UserAvatar.tsx
│   │   ├── passport/
│   │   │   ├── PassportMap.tsx           # Interactive visited-cities map
│   │   │   └── VisitScrapbook.tsx
│   │   ├── chat/
│   │   │   ├── ChatRoom.tsx              # Realtime message list
│   │   │   ├── MessageBubble.tsx
│   │   │   └── LFGCard.tsx
│   │   └── booking/
│   │       ├── SlotPicker.tsx
│   │       └── BookingConfirmation.tsx
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                 # createBrowserClient (singleton)
│   │   │   ├── server.ts                 # createServerClient (RSC / Route Handler)
│   │   │   └── middleware.ts             # Supabase session refresh middleware
│   │   ├── mapbox.ts                     # Mapbox helper + token
│   │   ├── constants.ts                  # App-wide constants (categories, XP values)
│   │   └── utils.ts                      # cn(), formatDate(), slugify() …
│   │
│   ├── hooks/                            # Client-side React hooks
│   │   ├── useUser.ts                    # Current auth user + profile
│   │   ├── usePlaces.ts                  # Map/discovery data
│   │   ├── useFriends.ts                 # Friend graph
│   │   ├── useRealtimeChat.ts            # Supabase Realtime channel
│   │   └── useNotifications.ts           # Live notification stream
│   │
│   ├── store/                            # Zustand global state slices
│   │   ├── useMapStore.ts                # Viewport, active filters
│   │   ├── useAuthStore.ts               # Session + user profile
│   │   └── useChatStore.ts               # Optimistic messages
│   │
│   └── styles/
│       └── globals.css                   # Tailwind base + CSS variables
│
├── public/
│   └── icons/, images/
│
├── middleware.ts                          # Auth guard (wraps supabase middleware)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
