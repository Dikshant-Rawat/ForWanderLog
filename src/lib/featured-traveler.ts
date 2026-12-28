import type { WanderProfile } from '@/components/wander-license'

export const featuredTraveler: WanderProfile = {
  member_number: 42,
  avatar_url: '/assets/wander-portrait.webp',
  full_name: 'Maya Mehra',
  handle: 'mayaontheroad',
  home_base: 'Delhi, IN',
  joined_at: '2026-01-14',
  city_count: 12,
  vibe_tag: 'Cafe Hopper',
  travel_style: 'Heritage, street food & solo trips',
  badges: [{ type: 'community', label: 'Verified Explorer' }, { type: 'local', label: 'Authorized Local' }],
  trips: [
    { city: 'Delhi', country: 'India', note: 'Old Delhi lanes and late-night chaat' },
    { city: 'Jaipur', country: 'India', note: 'Pink City courtyards and rooftop cafés' },
    { city: 'Pondicherry', country: 'India', note: 'A slow weekend by the sea' },
  ],
}

const tripDetails = [
  { slug: 'delhi', title: 'A day in Old Delhi', itinerary: ['Start with a slow walk through the lanes around Jama Masjid.', 'Stop by a neighborhood café or pick up a plate of chaat.', 'Finish near the Red Fort as the light turns gold.'] },
  { slug: 'jaipur', title: 'A weekend in the Pink City', itinerary: ['Walk through the old city before the afternoon heat.', 'Spend an hour exploring the courtyards at City Palace.', 'Find a rooftop café for an evening view of the city.'] },
  { slug: 'pondicherry', title: 'Slow days by the sea', itinerary: ['Watch sunrise from the Promenade.', 'Walk to White Town and pause for a long café lunch.', 'End the day with a stroll through Bharati Park.'] },
]

export const fieldNotes = featuredTraveler.trips.map((trip, index) => ({ ...trip, ...tripDetails[index] }))