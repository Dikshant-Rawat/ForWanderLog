'use client';

import { useState } from 'react';
import { useBookings, useAvailableSlots } from '@/hooks/useBookings';
import SlotPicker from '@/components/booking/SlotPicker';
import BookingConfirmation from '@/components/booking/BookingConfirmation';

interface BookingFlowProps {
  place: {
    id: string;
    name: string;
    slug: string;
    booking_config?: {
      price_per_slot?: number;
      slot_duration_minutes?: number;
    };
  };
  isOpen: boolean;
  onClose: () => void;
  onBookingClose?: () => void;
  onBookingComplete: (booking: any) => void;
}

export default function BookingFlow({
  place,
  isOpen,
  onClose,
  onBookingComplete,
}: BookingFlowProps) {
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const { slots, isLoading } = useAvailableSlots(place?.id || null, date, 1);
  const [selectedSlot, setSelectedSlot] = useState<ReturnType<typeof useBookings>['bookings'] extends never ? any : any>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const { createBooking } = useBookings();

  const handleBook = async () => {
    if (!selectedSlot || !place) return;

    setIsConfirming(true);
    try {
      const result = await createBooking(
        place.id,
        date,
        selectedSlot.slot_start,
        1,
      );
      setBookingResult({
        id: result,
        place_name: place.name,
        place_slug: place.slug,
      });
    } catch (err) {
      alert('Booking failed: ' + (err as Error).message);
    } finally {
      setIsConfirming(false);
    }
  };

  if (bookingResult) {
    return (
      <BookingConfirmation
        bookingId={bookingResult.id}
        placeName={bookingResult.place_name}
        placeSlug={bookingResult.place_slug}
        slotDate={date}
        slotStart={selectedSlot?.slot_start || ''}
        slotEnd={selectedSlot?.slot_end || ''}
        partySize={1}
        amountTotal={selectedSlot?.price || 0}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-semibold text-white">Book {place?.name}</h2>
      <SlotPicker
        slots={slots}
        isLoading={isLoading}
        selectedSlot={selectedSlot}
        onSelectSlot={setSelectedSlot}
        price={place?.booking_config?.price_per_slot || 0}
      />
      <button
        onClick={handleBook}
        disabled={!selectedSlot || isConfirming}
        className="w-full py-3 bg-sky-500 text-white rounded-xl font-semibold disabled:opacity-50"
      >
        {isConfirming ? 'Booking...' : 'Confirm Booking'}
      </button>
    </div>
  );
}