'use client';

/**
 * UnmappedList — Displays Zomato restaurants that couldn't be geocode-matched.
 * Shows per-city list with "Location not mapped" tag.
 */

import { useState } from 'react';
import { button } from '@/components/site';

export interface UnmappedItem {
  restaurant_name: string;
  city: string;
  cuisine: string;
  rating: string;
}

interface Props {
  items: UnmappedItem[];
  city: string;
  onAddToMap: (item: UnmappedItem) => void;
}

export default function UnmappedList({ items, city, onAddToMap }: Props) {
  const [expanded, setExpanded] = useState(true);

  if (!items.length) return null;

  return (
    <div className="mt-4 rounded-xl border border-[#363834] bg-[#141717] p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="font-display text-sm font-bold text-paper">Location not mapped ({items.length})</h3>
        <button
          type="button"
        onClick={() => setExpanded(!expanded)}
          className={`${button.secondary} px-2 py-1 text-xs`}
        >
          {expanded ? 'Collapse' : 'Expand'}
        </button>
      </div>
      {expanded && (
        <ul className="space-y-2 max-h-[200px] overflow-y-auto">
          {items.map((item, idx) => (
            <li key={idx} className="flex flex-col gap-1 p-2 rounded-lg border border-[#2a2d2c] bg-[#0f1010] hover:bg-[#1a1a1a]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-paper">{item.restaurant_name}</span>
                <span className="text-xs text-[#8c8c7f]">{item.cuisine}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#a6aaa1]">
                <span>{item.city}</span>
                <span>•</span>
                <span>{item.rating || 'No rating'}</span>
              </div>
              <button
                type="button"
                onClick={() => onAddToMap(item)}
                className={`${button.ghost} mt-2 px-3 py-1 text-xs self-end`}
              >
                Add to map
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
