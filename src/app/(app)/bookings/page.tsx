'use client';

/**
 * /bookings — User's bookings list.
 */
import { useState } from 'react';
import { useBookings } from '@/hooks/useBookings';
import BookingCard from '@/components/booking/BookingCard';

type Filter = 'all' | 'upcoming' | 'past' | 'cancelled';

export default function BookingsPage() {
  const { bookings, isLoading, cancelBooking, refresh } = useBookings();
  const [filter, setFilter] = useState<Filter>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const now = new Date();

  const filteredBookings = bookings.filter(b => {
    const bookingDate = new Date(b.slot_date);
    switch (filter) {
      case 'upcoming':
        return bookingDate >= now && ['pending', 'confirmed'].includes(b.status);
      case 'past':
        return bookingDate < now || b.status === 'completed';
      case 'cancelled':
        return b.status === 'cancelled';
      default:
        return true;
    }
  });

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
    } catch (err) {
      alert('Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const filterCounts = {
    all: bookings.length,
    upcoming: bookings.filter(b => new Date(b.slot_date) >= now && ['pending', 'confirmed'].includes(b.status)).length,
    past: bookings.filter(b => new Date(b.slot_date) < now || b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-20 px-4 py-3 bg-slate-950/80 backdrop-blur-xl border-b border-white/8">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-semibold text-white">My Bookings</h1>
          <button
            onClick={refresh}
            className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/8 transition-all cursor-pointer"
            aria-label="Refresh"
          >
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-thin">
        {(['all', 'upcoming', 'past', 'cancelled'] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer capitalize
              ${filter === f
                ? 'bg-sky-500 text-white'
                : 'bg-white/[0.05] text-white/50 hover:text-white hover:bg-white/[0.08]'
              }`}
          >
            {f} ({filterCounts[f]})
          </button>
        ))}
      </div>

      {/* Bookings list */}
      <main className="max-w-lg mx-auto px-4 py-2 space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/6 animate-pulse">
              <div className="w-20 h-20 rounded-lg bg-white/10" />
              <div className="flex-1 space-y-2">
                <div className="w-32 h-4 rounded bg-white/10" />
                <div className="w-24 h-3 rounded bg-white/10" />
              </div>
            </div>
          ))
        ) : filteredBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-sky-500/10 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-sky-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="14" height="13" rx="2" />
                <path d="M7 2v4M13 2v4M3 9h14" />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-white mb-1">No bookings</h2>
            <p className="text-sm text-white/50 max-w-xs">
              {filter === 'all'
                ? "You haven't made any bookings yet. Explore places and book your first slot!"
                : `No ${filter} bookings found.`}
            </p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={cancellingId === booking.id ? undefined : handleCancel}
            />
          ))
        )}
      </main>
    </div>
  );
}