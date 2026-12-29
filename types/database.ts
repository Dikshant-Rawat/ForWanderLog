/**
 * ForWanderlog — Supabase TypeScript Type Definitions
 * Auto-syncs with: supabase/migrations/00001_init_schema.sql
 *
 * Keep this file the single source of truth for all DB shapes.
 * Run `supabase gen types typescript` to regenerate from the live schema.
 */

// ─────────────────────────────────────────────────────────────
// Scalar ENUM mirrors
// ─────────────────────────────────────────────────────────────

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export type PlaceCategory =
  | 'cafe'
  | 'restaurant'
  | 'bar'
  | 'co_working'
  | 'sports_turf'
  | 'gaming_zone'
  | 'park'
  | 'startup_hub'
  | 'hidden_gem'
  | 'other';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type NotificationType =
  | 'friend_request'
  | 'friend_accepted'
  | 'place_checkin'
  | 'new_review'
  | 'booking_update'
  | 'mention';

export type VibeTag =
  | 'chill'
  | 'lively'
  | 'romantic'
  | 'work_friendly'
  | 'family_friendly'
  | 'hidden_gem'
  | 'touristy'
  | 'late_night'
  | 'instagrammable'
  | 'sports';

// ─────────────────────────────────────────────────────────────
// Shared JSONB shapes
// ─────────────────────────────────────────────────────────────

export interface SocialLinks {
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  youtube?: string;
  [key: string]: string | undefined;
}

export interface ContactInfo {
  phone?: string;
  email?: string;
  website?: string;
}

export interface DayHours {
  open: string;   // "09:00"
  close: string;  // "22:00"
  closed?: boolean;
}

export interface OperatingHours {
  mon?: DayHours;
  tue?: DayHours;
  wed?: DayHours;
  thu?: DayHours;
  fri?: DayHours;
  sat?: DayHours;
  sun?: DayHours;
}

export interface BookingConfig {
  slot_duration_minutes: number;   // default slot length
  advance_days: number;            // how far ahead bookings open
  price_per_slot: number;
  currency: string;
  max_party_size: number;
}

export interface UserPreferences {
  notifications_enabled?: boolean;
  discovery_radius_km?: number;
  preferred_categories?: PlaceCategory[];
  email_digest?: 'daily' | 'weekly' | 'never';
}

export interface PaymentMeta {
  gateway?: string;
  payment_id?: string;
  order_id?: string;
  method?: string;
}

// ─────────────────────────────────────────────────────────────
// TABLE TYPES — Row (DB read), Insert (write), Update (partial)
// ─────────────────────────────────────────────────────────────

// ── users ──────────────────────────────────────────────────

export interface UserRow {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  full_name: string | null;       // Wander License full name
  bio: string | null;             // Short bio, max 200 chars
  hometown: string | null;
  current_city: string | null;
  home_base: string | null;       // Wander License home base / city
  passport_level: number;
  total_xp: number;
  is_verified: boolean;
  is_public: boolean;
  website_url: string | null;
  social_links: SocialLinks;
  preferences: UserPreferences;
  license_number: number;          // 0 = not yet issued
  card_theme: string;             // e.g. 'classic'
  profile_visibility: 'private' | 'friends' | 'public';
  vibe_tag: 'chill' | 'lively' | 'romantic' | 'work_friendly' | 'family_friendly' | 'hidden_gem' | 'touristy' | 'late_night' | 'instagrammable' | 'sports' | null;  // Wander License vibe
  quote: string | null;           // Wander License custom quote (max 120 chars)
  photo_url: string | null;       // Wander License profile photo URL
  created_at: string;
  updated_at: string;
}

export interface UserInsert {
  id: string;                    // must match auth.users.id
  username: string;
  display_name: string;
  avatar_url?: string | null;
  full_name?: string | null;     // Wander License full name
  bio?: string | null;
  hometown?: string | null;
  current_city?: string | null;
  home_base?: string | null;     // Wander License home base / city
  passport_level?: number;
  total_xp?: number;
  is_verified?: boolean;
  is_public?: boolean;
  website_url?: string | null;
  social_links?: SocialLinks;
  preferences?: UserPreferences;
  license_number?: number;       // leave 0; trigger issues the next number
  card_theme?: string;
  profile_visibility?: 'private' | 'friends' | 'public';
  vibe_tag?: 'chill' | 'lively' | 'romantic' | 'work_friendly' | 'family_friendly' | 'hidden_gem' | 'touristy' | 'late_night' | 'instagrammable' | 'sports';  // Wander License vibe
  quote?: string;                // Wander License custom quote (max 120 chars)
  photo_url?: string;            // Wander License profile photo URL
}

export type UserUpdate = Partial<Omit<UserInsert, 'id'>>;

// ── card_codes (Wander License QR codes) ─────────────────────
export interface CardCodeRow {
  code: string;
  user_id: string;
  active: boolean;
  created_at: string;
}

export interface CardCodeInsert {
  code: string;
  user_id: string;
  active?: boolean;
}

// ── places ──────────────────────────────────────────────────

export interface PlaceRow {
  id: string;
  name: string;
  slug: string;
  category: PlaceCategory;
  description: string | null;
  address: string;
  city: string;
  state: string | null;
  country: string;
  postal_code: string | null;
  /** Raw PostGIS GEOGRAPHY; JS clients receive { lat, lng } via computed columns */
  location: unknown;
  cover_image_url: string | null;
  image_urls: string[];
  operating_hours: OperatingHours;
  amenities: string[];
  vibe_tags: VibeTag[];
  contact_info: ContactInfo;
  social_links: SocialLinks;
  is_bookable: boolean;
  booking_config: BookingConfig | Record<string, never>;
  avg_rating: number;
  avg_crowd_level: number;
  avg_wifi_rating: number;
  avg_price_rating: number;
  total_reviews: number;
  total_visits: number;
  is_verified: boolean;
  is_active: boolean;
  submitted_by: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
}

/** Convenience shape returned by the map API (lat/lng extracted) */
export interface PlaceWithCoords extends Omit<PlaceRow, 'location'> {
  lat: number;
  lng: number;
}

export interface PlaceInsert {
  name: string;
  slug: string;
  category: PlaceCategory;
  description?: string | null;
  address: string;
  city: string;
  state?: string | null;
  country?: string;
  postal_code?: string | null;
  /** Pass as "POINT(lng lat)" WKT string or use helper fn */
  location: string;
  cover_image_url?: string | null;
  image_urls?: string[];
  operating_hours?: OperatingHours;
  amenities?: string[];
  vibe_tags?: VibeTag[];
  contact_info?: ContactInfo;
  social_links?: SocialLinks;
  is_bookable?: boolean;
  booking_config?: BookingConfig;
  submitted_by?: string | null;
}

export type PlaceUpdate = Partial<Omit<PlaceInsert, 'slug'>>;

// ── friendships ──────────────────────────────────────────────

export interface FriendshipRow {
  id: string;
  requester: string;
  addressee: string;
  status: FriendshipStatus;
  created_at: string;
  updated_at: string;
}

export interface FriendshipInsert {
  requester: string;
  addressee: string;
  status?: FriendshipStatus;
}

export type FriendshipUpdate = Pick<FriendshipRow, 'status'>;

// ── user_visits ──────────────────────────────────────────────

export interface UserVisitRow {
  id: string;
  user_id: string;
  place_id: string;
  visited_at: string;
  note: string | null;
  photos: string[];
  is_public: boolean;
  xp_earned: number;
  created_at: string;
}

export interface UserVisitInsert {
  user_id: string;
  place_id: string;
  visited_at?: string;
  note?: string | null;
  photos?: string[];
  is_public?: boolean;
  xp_earned?: number;
}

export type UserVisitUpdate = Partial<Pick<UserVisitRow, 'note' | 'photos' | 'is_public'>>;

// ── reviews ──────────────────────────────────────────────────

export interface ReviewRow {
  id: string;
  user_id: string;
  place_id: string;
  visit_id: string | null;
  overall_rating: number;
  crowd_level: number | null;
  wifi_rating: number | null;
  price_rating: number | null;
  ambiance_rating: number | null;
  review_text: string | null;
  photos: string[];
  vibe_tags: VibeTag[];
  helpful_count: number;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReviewInsert {
  user_id: string;
  place_id: string;
  visit_id?: string | null;
  overall_rating: number;
  crowd_level?: number | null;
  wifi_rating?: number | null;
  price_rating?: number | null;
  ambiance_rating?: number | null;
  review_text?: string | null;
  photos?: string[];
  vibe_tags?: VibeTag[];
}

export type ReviewUpdate = Partial<
  Pick<ReviewInsert, 'overall_rating' | 'crowd_level' | 'wifi_rating' | 'price_rating' | 'ambiance_rating' | 'review_text' | 'photos' | 'vibe_tags'>
>;

// ── bookings ──────────────────────────────────────────────────

export interface BookingRow {
  id: string;
  user_id: string;
  place_id: string;
  status: BookingStatus;
  slot_date: string;
  slot_start: string;
  slot_end: string;
  party_size: number;
  amount_total: number;
  currency: string;
  payment_intent: string | null;
  payment_meta: PaymentMeta;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  special_requests: string | null;
  xp_earned: number;
  created_at: string;
  updated_at: string;
}

export interface BookingInsert {
  user_id: string;
  place_id: string;
  slot_date: string;
  slot_start: string;
  slot_end: string;
  party_size: number;
  amount_total: number;
  currency?: string;
  payment_intent?: string | null;
  payment_meta?: PaymentMeta;
  special_requests?: string | null;
  xp_earned?: number;
}

export type BookingUpdate = Partial<Pick<BookingRow, 'status' | 'confirmed_at' | 'cancelled_at' | 'cancellation_reason' | 'payment_intent' | 'payment_meta'>>;

// ── chat_rooms ────────────────────────────────────────────────

export interface ChatRoomRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  place_id: string | null;
  is_lfg: boolean;
  lfg_sport: string | null;
  member_count: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
}

export interface ChatRoomInsert {
  name: string;
  slug: string;
  description?: string | null;
  city?: string | null;
  place_id?: string | null;
  is_lfg?: boolean;
  lfg_sport?: string | null;
  created_by?: string | null;
}

// ── chat_messages ─────────────────────────────────────────────

export interface ChatMessageRow {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  media_urls: string[];
  reply_to: string | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatMessageInsert {
  room_id: string;
  user_id: string;
  content: string;
  media_urls?: string[];
  reply_to?: string | null;
}

// ── notifications ─────────────────────────────────────────────

export interface NotificationRow {
  id: string;
  recipient_id: string;
  actor_id: string | null;
  type: NotificationType;
  entity_type: string | null;
  entity_id: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

// ── place_saves ───────────────────────────────────────────────

export interface PlaceSaveRow {
  user_id: string;
  place_id: string;
  created_at: string;
}

// ─────────────────────────────────────────────────────────────
// JOINED / ENRICHED VIEW TYPES (used in API responses)
// ─────────────────────────────────────────────────────────────

/** Full user profile returned on the public profile page */
export interface UserProfile extends UserRow {
  visit_count: number;
  review_count: number;
  friend_count: number;
  /** Friendship status relative to the viewing user */
  friendship_status?: FriendshipStatus | null;
}

/** Place card shown on the map and listing pages */
export interface PlaceCard extends PlaceWithCoords {
  is_saved?: boolean;            // relative to current user
  user_has_visited?: boolean;
  user_review?: ReviewRow | null;
}

/** Activity feed item (social graph) */
export interface ActivityFeedItem {
  id: string;
  actor: Pick<UserRow, 'id' | 'username' | 'display_name' | 'avatar_url'>;
  type: 'checkin' | 'review' | 'friend_joined';
  place?: Pick<PlaceRow, 'id' | 'name' | 'slug' | 'city' | 'cover_image_url' | 'category'>;
  visit?: UserVisitRow;
  review?: ReviewRow;
  created_at: string;
}

/** Chat message enriched with sender profile */
export interface ChatMessageWithUser extends ChatMessageRow {
  user: Pick<UserRow, 'id' | 'username' | 'display_name' | 'avatar_url'>;
}

// ─────────────────────────────────────────────────────────────
// Supabase Database type map (used with createClient<Database>)
// ─────────────────────────────────────────────────────────────

export type Database = {
  public: {
    Tables: {
      users: {
        Row: UserRow;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      places: {
        Row: PlaceRow;
        Insert: PlaceInsert;
        Update: PlaceUpdate;
      };
      friendships: {
        Row: FriendshipRow;
        Insert: FriendshipInsert;
        Update: FriendshipUpdate;
      };
      user_visits: {
        Row: UserVisitRow;
        Insert: UserVisitInsert;
        Update: UserVisitUpdate;
      };
      reviews: {
        Row: ReviewRow;
        Insert: ReviewInsert;
        Update: ReviewUpdate;
      };
      bookings: {
        Row: BookingRow;
        Insert: BookingInsert;
        Update: BookingUpdate;
      };
      chat_rooms: {
        Row: ChatRoomRow;
        Insert: ChatRoomInsert;
        Update: Partial<ChatRoomInsert>;
      };
      chat_messages: {
        Row: ChatMessageRow;
        Insert: ChatMessageInsert;
        Update: Partial<Pick<ChatMessageRow, 'content' | 'is_deleted' | 'media_urls'>>;
      };
      notifications: {
        Row: NotificationRow;
        Insert: Omit<NotificationRow, 'id' | 'created_at'>;
        Update: Pick<NotificationRow, 'is_read'>;
      };
      place_saves: {
        Row: PlaceSaveRow;
        Insert: Omit<PlaceSaveRow, 'created_at'>;
        Update: never;
      };
      card_codes: {
        Row: CardCodeRow;
        Insert: CardCodeInsert;
        Update: Pick<CardCodeRow, 'active'>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_nearby_places: {
        Args: {
          _lat: number;
          _lng: number;
          _radius_m: number;
          _categories: string[] | null;
          _search: string | null;
          _bookable: boolean | null;
          _limit: number;
          _offset: number;
          _user_id: string | null;
        };
        Returns: {
          id: string;
          name: string;
          slug: string;
          category: string;
          description: string | null;
          address: string;
          city: string;
          state: string | null;
          country: string;
          postal_code: string | null;
          cover_image_url: string | null;
          image_urls: string[];
          operating_hours: Record<string, unknown>;
          amenities: string[];
          vibe_tags: string[];
          contact_info: Record<string, unknown>;
          social_links: Record<string, unknown>;
          is_bookable: boolean;
          booking_config: Record<string, unknown>;
          avg_rating: number;
          avg_crowd_level: number;
          avg_wifi_rating: number;
          avg_price_rating: number;
          total_reviews: number;
          total_visits: number;
          is_verified: boolean;
          lat: number;
          lng: number;
          distance_m: number;
          is_saved: boolean;
          user_has_visited: boolean;
        }[];
      };
      get_activity_feed: {
        Args: {
          _user_id: string;
          _limit: number;
          _offset: number;
        };
        Returns: {
          id: string;
          actor_id: string;
          actor_username: string;
          actor_display_name: string;
          actor_avatar_url: string | null;
          action_type: 'checkin' | 'review';
          place_id: string;
          place_name: string;
          place_slug: string;
          place_city: string;
          place_category: string;
          place_cover_url: string | null;
          visit_id: string | null;
          visit_note: string | null;
          visit_photos: string[];
          visit_visited_at: string | null;
          review_id: string | null;
          review_rating: number | null;
          review_text: string | null;
          created_at: string;
        }[];
      };
      get_friends: {
        Args: { _user_id: string };
        Returns: {
          user_id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          current_city: string | null;
          passport_level: number;
          total_xp: number;
          is_verified: boolean;
          friendship_id: string;
          status: string;
          created_at: string;
        }[];
      };
      get_pending_requests: {
        Args: { _user_id: string };
        Returns: {
          friendship_id: string;
          requester_id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          current_city: string | null;
          passport_level: number;
          created_at: string;
        }[];
      };
      send_friend_request: {
        Args: { _requester_id: string; _addressee_id: string };
        Returns: string;
      };
      accept_friend_request: {
        Args: { _friendship_id: string; _user_id: string };
        Returns: void;
      };
      decline_friend_request: {
        Args: { _friendship_id: string; _user_id: string };
        Returns: void;
      };
      remove_friend: {
        Args: { _friendship_id: string; _user_id: string };
        Returns: void;
      };
      get_passport_stats: {
        Args: { _user_id: string };
        Returns: {
          total_xp: number;
          passport_level: number;
          tier_label: string;
          xp_to_next_level: number;
          visit_count: number;
          city_count: number;
          review_count: number;
          booking_count: number;
          total_friends: number;
          badge_count: number;
        }[];
      };
      get_visited_cities: {
        Args: { _user_id: string };
        Returns: {
          city: string;
          state: string | null;
          country: string;
          visit_count: number;
          unique_places: number;
          first_visit: string;
          last_visit: string;
        }[];
      };
      get_passport_timeline: {
        Args: { _user_id: string; _limit: number; _offset: number };
        Returns: {
          visit_id: string;
          place_id: string;
          place_name: string;
          place_slug: string;
          place_category: string;
          place_city: string;
          place_state: string | null;
          place_cover_url: string | null;
          place_lat: number;
          place_lng: number;
          note: string | null;
          photos: string[];
          visited_at: string;
          xp_earned: number;
        }[];
      };
      get_chat_rooms: {
        Args: { _user_id?: string | null };
        Returns: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          city: string | null;
          place_id: string | null;
          is_lfg: boolean;
          lfg_sport: string | null;
          member_count: number;
          created_by: string | null;
          created_at: string;
          is_member: boolean;
        }[];
      };
      get_chat_messages: {
        Args: { _room_id: string; _limit: number; _offset: number };
        Returns: {
          id: string;
          room_id: string;
          user_id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          content: string;
          media_urls: string[];
          reply_to: string | null;
          is_deleted: boolean;
          created_at: string;
        }[];
      };
      send_chat_message: {
        Args: { _room_id: string; _user_id: string; _content: string; _media_urls: string[]; _reply_to: string | null };
        Returns: string;
      };
      delete_chat_message: {
        Args: { _message_id: string; _user_id: string };
        Returns: void;
      };
      create_lfg_room: {
        Args: { _name: string; _city: string; _lfg_sport: string; _created_by: string; _description?: string | null };
        Returns: string;
      };
      get_lfg_rooms: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          city: string | null;
          lfg_sport: string | null;
          member_count: number;
          created_at: string;
        }[];
      };
      get_my_bookings: {
        Args: { _user_id: string };
        Returns: {
          id: string;
          place_id: string;
          place_name: string;
          place_slug: string;
          place_category: string;
          place_address: string;
          place_city: string;
          place_cover_url: string | null;
          status: string;
          slot_date: string;
          slot_start: string;
          slot_end: string;
          party_size: number;
          amount_total: number;
          currency: string;
          confirmed_at: string | null;
          cancelled_at: string | null;
          special_requests: string | null;
          xp_earned: number;
          created_at: string;
        }[];
      };
      get_available_slots: {
        Args: { _place_id: string; _slot_date: string; _party_size: number };
        Returns: {
          slot_start: string;
          slot_end: string;
          is_available: boolean;
          price: number;
        }[];
      };
      create_booking: {
        Args: { _user_id: string; _place_id: string; _slot_date: string; _slot_start: string; _party_size: number; _special_requests?: string | null };
        Returns: string;
      };
      confirm_booking: {
        Args: { _booking_id: string; _user_id: string };
        Returns: void;
      };
      cancel_booking: {
        Args: { _booking_id: string; _user_id: string; _cancellation_reason?: string | null };
        Returns: void;
      };
    };
    Enums: {
      friendship_status: FriendshipStatus;
      place_category: PlaceCategory;
      booking_status: BookingStatus;
      notification_type: NotificationType;
      vibe_tag: VibeTag;
    };
  };
};
