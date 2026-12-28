'use client';

import { useParams } from 'next/navigation';
import { useBookings } from '@/hooks/useBookings';
import { formatDate } from '@/lib/utils';
import { useEffect, useState } from 'react';

export default function BookingDetailPage() {
  const params = useParams();
  const bookingId = params.bookingId as string;
  const { bookings, isLoading, cancelBooking } = useBookings();
  const booking = bookings.find(b => b.id === bookingId);

  if (isLoading) return <div className="p-8 text-center text-white">Loading...</div>;
  if (!booking) return <div className="p-8 text-center text-white">Booking not found.</div>;

  return (
    <div className="max-w-lg mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-white">Booking Details</h1>

      <div className="bg-white/[0.04] border border-white/8 rounded-xl p-6 space-y-4">
        <div className="flex justify-between items-start">
          <h2 className="text-xl font-semibold text-white">{booking.place_name}</h2>
          <span className={cn('px-2 py-1 rounded text-xs', booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400')}>
            {booking.status.toUpperCase()}
          </span>
        </div>

        <div className="space-y-2 text-white/70">
          <p>Date: {formatDate(booking.slot_date)}</p>
          <p>Time: {booking.slot_start} - {booking.slot_end}</p>
          <p>Guests: {booking.party_size}</p>
        </div>

        {booking.status !== 'cancelled' && (
          <button
            onClick={() => cancelBooking(booking.id, 'User requested cancellation')}
            className="w-full py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
          >
            Cancel Booking
          </button>
        )}
      </div>
    </div>
  );
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}
