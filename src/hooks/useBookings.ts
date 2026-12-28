'use client';

/**
 * useBookings — manage user's bookings.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database';

type BookingRow = Database['public']['Tables']['bookings']['Row'];

// Type helper for RPC calls
type RPCEntity = Database['public']['Functions'];

export interface BookingWithPlace {
  id: string;
  place_id: string;
  user_id: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  slot_date: string;
  slot_start: string;
  slot_end: string;
  party_size: number;
  amount_total: number;
  currency: string;
  special_requests: string | null;
  xp_earned: number;
  created_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  // Extended fields from RPC
  place_name: string;
  place_slug: string;
  place_category: string;
  place_address: string;
  place_city: string;
  place_cover_url: string | null;
}

export interface AvailableSlot {
  slot_start: string;
  slot_end: string;
  is_available: boolean;
  price: number;
}

export function useBookings() {
  const [bookings, setBookings] = useState<BookingWithPlace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setBookings([]);
        return;
      }

      const { data, error: err } = await supabase.rpc('get_my_bookings', { _user_id: user.id } as any);
      if (err) throw err;
      setBookings((data as BookingWithPlace[]) || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const createBooking = async (
    placeId: string,
    slotDate: string,
    slotStart: string,
    partySize: number,
    specialRequests?: string
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('create_booking', {
      _user_id: user.id,
      _place_id: placeId,
      _slot_date: slotDate,
      _slot_start: slotStart,
      _party_size: partySize,
      _special_requests: specialRequests || null,
    } as any);
    if (error) throw error;
    await fetchBookings();
    return data;
  };

  const confirmBooking = async (bookingId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('confirm_booking', {
      _booking_id: bookingId,
      _user_id: user.id,
    } as any);
    if (error) throw error;
    await fetchBookings();
  };

  const cancelBooking = async (bookingId: string, reason?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('cancel_booking', {
      _booking_id: bookingId,
      _user_id: user.id,
      _cancellation_reason: reason || null,
    } as any);
    if (error) throw error;
    await fetchBookings();
  };

  return {
    bookings,
    isLoading,
    error,
    refresh: fetchBookings,
    createBooking,
    confirmBooking,
    cancelBooking,
  };
}

/**
 * useAvailableSlots — fetch available time slots for a place on a given date.
 */
export function useAvailableSlots(placeId: string | null, date: string | null, partySize = 1) {
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSlots = useCallback(async () => {
    if (!placeId || !date) {
      setSlots([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: err } = await supabase.rpc('get_available_slots', {
        _place_id: placeId,
        _slot_date: date,
        _party_size: partySize,
      } as any);
      if (err) throw err;
      setSlots((data as AvailableSlot[]) || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [placeId, date, partySize]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  return { slots, isLoading, error, refresh: fetchSlots };
}