'use client';

/**
 * BookingCard — Single booking item in the bookings list.
 */
import Link from 'next/link';
import { cn, formatDate } from '@/lib/utils';
import type { BookingWithPlace } from '@/hooks/useBookings';

interface BookingCardProps {
  booking: BookingWithPlace;
  onCancel?: (id: string) => void;
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  pending:   { bg: 'bg-amber-500/15', text: 'text-amber-400', label: 'Pending' },
  confirmed: { bg: 'bg-green-500/15', text: 'text-green-400', label: 'Confirmed' },
  cancelled: { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Cancelled' },
  completed: { bg: 'bg-sky-500/15', text: 'text-sky-400', label: 'Completed' },
};

export default function BookingCard({ booking, onCancel }: BookingCardProps) {
  const status = statusColors[booking.status] || statusColors.pending;
  const isPast = new Date(booking.slot_date) < new Date();
  const canCancel = ['pending', 'confirmed'].includes(booking.status) && !isPast;

  return (
    <div className="flex gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/6 hover:border-white/10 transition-all">
      {/* Place cover */}
      <Link href={`/explore/${booking.place_slug}`} className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-slate-800">
        {booking.place_cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={booking.place_cover_url} alt={booking.place_name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30">
            <svg className="w-8 h-8" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/explore/${booking.place_slug}`} className="text-sm font-medium text-white hover:text-sky-400 transition-colors">
              {booking.place_name}
            </Link>
            <p className="text-xs text-white/40">{booking.place_city}</p>
          </div>
          <span className={cn('flex-shrink-0 text-2xs px-2 py-0.5 rounded-full font-medium', status.bg, status.text)}>
            {status.label}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-2 text-xs text-white/50">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="4" width="14" height="13" rx="2" />
              <path d="M7 2v4M13 2v4M3 9h14" />
            </svg>
            {formatDate(booking.slot_date)}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="10" cy="10" r="7" />
              <path d="M10 6v4l3 2" />
            </svg>
            {new Date(`2000-01-01T${booking.slot_start}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM4 16c0-3.314 2.686-6 6-6s6 2.686 6 6" />
            </svg>
            {booking.party_size} {booking.party_size === 1 ? 'guest' : 'guests'}
          </span>
        </div>

        {booking.amount_total > 0 && (
          <p className="text-sm font-medium text-sky-400 mt-1">
            ₹{booking.amount_total.toFixed(0)}
          </p>
        )}
      </div>

      {/* Cancel button */}
      {canCancel && onCancel && (
        <button
          onClick={() => onCancel(booking.id)}
          className="self-start p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          aria-label="Cancel booking"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}