/**
 * ForWanderlog — App-wide constants
 */
import type { PlaceCategory, VibeTag } from '@/../../types/database';

// ─── XP System ───────────────────────────────────────────────
export const XP = {
  CHECKIN: 10,
  REVIEW: 25,
  BOOKING_COMPLETE: 20,
  FIRST_CITY: 50,
  PASSPORT_LEVEL_UP: 100,
} as const;

// ─── Passport Tiers ──────────────────────────────────────────
export const PASSPORT_TIER: Record<number, { label: string; minXp: number }> = {
  1:  { label: 'Wanderer',    minXp: 0 },
  2:  { label: 'Explorer',    minXp: 100 },
  3:  { label: 'Adventurer',  minXp: 300 },
  4:  { label: 'Trailblazer', minXp: 600 },
  5:  { label: 'Pathfinder',  minXp: 1000 },
  6:  { label: 'Nomad',       minXp: 1500 },
  7:  { label: 'Voyager',     minXp: 2200 },
  8:  { label: 'Pioneer',     minXp: 3200 },
  9:  { label: 'Legend',      minXp: 5000 },
  10: { label: 'Wanderlog God', minXp: 10000 },
};

// ─── Place categories ─────────────────────────────────────────
export const PLACE_CATEGORY_LABELS: Record<PlaceCategory, string> = {
  cafe:         'Café',
  restaurant:   'Restaurant',
  bar:          'Bar',
  co_working:   'Co-Working',
  sports_turf:  'Sports Turf',
  gaming_zone:  'Gaming Zone',
  park:         'Park',
  startup_hub:  'Startup Hub',
  hidden_gem:   'Hidden Gem',
  other:        'Other',
};

export const PLACE_CATEGORY_ICONS: Record<PlaceCategory, string> = {
  cafe:         '☕',
  restaurant:   '🍽️',
  bar:          '🍻',
  co_working:   '💻',
  sports_turf:  '⚽',
  gaming_zone:  '🎮',
  park:         '🌿',
  startup_hub:  '🚀',
  hidden_gem:   '💎',
  other:        '📍',
};

// ─── Vibe tags ────────────────────────────────────────────────
export const VIBE_TAG_LABELS: Record<VibeTag, string> = {
  chill:           'Chill',
  lively:          'Lively',
  romantic:        'Romantic',
  work_friendly:   'Work Friendly',
  family_friendly: 'Family Friendly',
  hidden_gem:      'Hidden Gem',
  touristy:        'Touristy',
  late_night:      'Late Night',
  instagrammable:  'Instagrammable',
  sports:          'Sports',
};

// ─── Booking ──────────────────────────────────────────────────
export const BOOKING_ADVANCE_DAYS = 7;   // how far ahead slots are shown
export const DEFAULT_SLOT_DURATION = 60; // minutes

// ─── Maps ─────────────────────────────────────────────────────
export const DEFAULT_MAP_CENTER: [number, number] = [77.209, 28.6139]; // New Delhi
export const DEFAULT_MAP_ZOOM = 12;
export const NEARBY_RADIUS_KM = 5;

// ─── Pagination ───────────────────────────────────────────────
export const PAGE_SIZE = 20;
