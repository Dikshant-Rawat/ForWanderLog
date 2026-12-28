'use client';

/**
 * SlotPicker — Calendar + time slot selection for bookings.
 */
import { useState, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { AvailableSlot } from '@/hooks/useBookings';

interface SlotPickerProps {
  slots: AvailableSlot[];
  isLoading: boolean;
  onSelectSlot: (slot: AvailableSlot) => void;
  selectedSlot: AvailableSlot | null;
  price: number;
  currency?: string;
  /**
   * The date (YYYY-MM-DD) the currently-rendered `slots` belong to.
   * When provided the picker is controlled — clicking a date calls
   * `onDateChange` so the host can refetch slots for that date.
   */
  date?: string;
  onDateChange?: (date: string) => void;
}

// Generate next 7 days
function getNextWeekDates(): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function SlotPicker({
  slots,
  isLoading,
  onSelectSlot,
  selectedSlot,
  price,
  currency = '₹',
  date,
  onDateChange,
}: SlotPickerProps) {
  const dates = useMemo(() => getNextWeekDates(), []);
  const [internalDate, setInternalDate] = useState<Date | null>(dates[0]);

  // Controlled vs uncontrolled date selection.
  const selectedDate = date ? new Date(date) : internalDate;

  const formatDate = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const isToday = (d: Date) => d.toDateString() === new Date().toDateString();

  // Notify the host of the active date so it can refetch slots.
  useEffect(() => {
    if (onDateChange && selectedDate) {
      onDateChange(toDateString(selectedDate));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // `slots` are already scoped to the active date by the host hook.
  const availableSlots = slots.filter(s => s.is_available);

  // Switch the active date — in controlled mode this triggers a refetch
  // via `onDateChange`; in uncontrolled mode it just updates local state.
  const handleDateClick = (d: Date) => {
    if (date) {
      if (onDateChange) onDateChange(toDateString(d));
    } else {
      setInternalDate(d);
    }
  };

  return (
    <div className="space-y-4">
      {/* Date selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {dates.map((date) => (
          <button
            key={date.toISOString()}
            onClick={() => handleDateClick(date)}
            className={cn(
              'flex-shrink-0 flex flex-col items-center px-4 py-2 rounded-xl border transition-all cursor-pointer',
              selectedDate?.toDateString() === date.toDateString()
                ? 'bg-sky-500/15 border-sky-500/50 text-sky-400'
                : 'bg-white/[0.02] border-white/10 text-white/60 hover:border-white/20'
            )}
          >
            <span className="text-xs">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
            <span className="text-lg font-semibold">{date.getDate()}</span>
            {isToday(date) && <span className="text-2xs text-sky-400">Today</span>}
          </button>
        ))}
      </div>

      {/* Time slots grid */}
      <div>
        <p className="text-xs text-white/40 mb-2">
          {availableSlots.length > 0 ? `${availableSlots.length} slots available` : 'No slots available'}
        </p>

        {isLoading ? (
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-10 rounded-lg bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : availableSlots.length === 0 ? (
          <div className="text-center py-8 text-white/40">
            <p className="text-sm">No slots available for this date</p>
            <p className="text-xs mt-1">Try another day</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {availableSlots.map((slot) => {
              const isSelected = selectedSlot?.slot_start === slot.slot_start;
              return (
                <button
                  key={slot.slot_start}
                  onClick={() => onSelectSlot(slot)}
                  className={cn(
                    'flex flex-col items-center justify-center py-2.5 rounded-lg border transition-all cursor-pointer',
                    isSelected
                      ? 'bg-sky-500 border-sky-500 text-white'
                      : 'bg-white/[0.02] border-white/10 hover:border-sky-500/50 text-white/70 hover:text-white'
                  )}
                >
                  <span className="text-sm font-medium">
                    {new Date(`2000-01-01T${slot.slot_start}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                  </span>
                  {price > 0 && (
                    <span className={cn('text-xs mt-0.5', isSelected ? 'text-white/80' : 'text-white/40')}>
                      {currency}{price}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}