'use client';

/**
 * BookingConfirmation — Shown after a booking is successfully created.
 *
 * Displays the confirmed slot details with a CTA to view the booking.
 */
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BookingConfirmationProps {
  bookingId: string;
  placeName: string;
  placeSlug: string;
  slotDate: string;
  slotStart: string;
  slotEnd: string;
  partySize: number;
  amountTotal: number;
  currency?: string;
  onClose?: () => void;
}

export default function BookingConfirmation({
  bookingId,
  placeName,
  placeSlug,
  slotDate,
  slotStart,
  slotEnd,
  partySize,
  amountTotal,
  currency = '₹',
  onClose,
}: BookingConfirmationProps) {
  const formatDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const formatTime = (t: string) =>
    new Date(`2000-01-01T${t}`).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });

  return (
    <div className="flex flex-col items-center text-center px-6 py-4">
      {/* Success icon */}
      <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-green-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 10l4 4 8-8" />
        </svg>
      </div>

      <h2 className="text-xl font-semibold text-white mb-1">Booking Confirmed!</h2>
      <p className="text-sm text-white/50 mb-5">
        Your booking has been placed successfully.
      </p>

      {/* Booking summary card */}
      <div className="w-full rounded-xl bg-white/[0.04] border border-white/8 p-4 text-left space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-500/15 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-sky-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="4" width="14" height="13" rx="2" />
              <path d="M7 2v4M13 2v4M3 9h14" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{placeName}</p>
            <p className="text-2xs text-white/40">Booking ID: {bookingId.slice(0, 8)}…</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <p className="text-white/40 mb-0.5">Date</p>
            <p className="text-white/80 font-medium">{formatDate(slotDate)}</p>
          </div>
          <div>
            <p className="text-white/40 mb-0.5">Time</p>
            <p className="text-white/80 font-medium">{formatTime(slotStart)} – {formatTime(slotEnd)}</p>
          </div>
          <div>
            <p className="text-white/40 mb-0.5">Guests</p>
            <p className="text-white/80 font-medium">{partySize} {partySize === 1 ? 'guest' : 'guests'}</p>
          </div>
          <div>
            <p className="text-white/40 mb-0.5">Total</p>
            <p className="text-white/80 font-medium">
              {amountTotal > 0 ? `${currency}${amountTotal.toFixed(0)}` : 'Free'}
            </p>
          </div>
        </div>
      </div>

      {/* CTAs */}
      <div className="flex gap-3 mt-5 w-full">
        <Link
          href={`/bookings/${bookingId}`}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white shadow-lg shadow-sky-500/25 transition-all active:scale-95"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M4 10l4 4 8-8" />
          </svg>
          View Booking
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-medium bg-white/8 border border-white/12 text-white hover:bg-white/14 transition-all active:scale-95"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}