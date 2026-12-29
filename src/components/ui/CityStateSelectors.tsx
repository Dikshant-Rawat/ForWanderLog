'use client';

/**
 * CityStateSelectors — State + City dropdowns to browse all India cities.
 * Reuses existing design tokens (same classes/patterns as other controls).
 */

export interface CityOption {
  city: string;
  state: string;
}

interface Props {
  states: string[];
  citiesByState: Record<string, CityOption[]>;
  selectedState: string;
  selectedCity: string;
  onStateChange: (state: string) => void;
  onCityChange: (city: string) => void;
  onSearch: (q: string) => void;
}

export default function CityStateSelectors({
  states,
  citiesByState,
  selectedState,
  selectedCity,
  onStateChange,
  onCityChange,
  onSearch,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm font-bold" htmlFor="state-select">State</label>
      <select
        id="state-select"
        value={selectedState}
        onChange={(e) => { onStateChange(e.target.value); onCityChange(''); }}
        className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm text-paper"
      >
        <option value="">All states</option>
        {states.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <label className="text-sm font-bold" htmlFor="city-select">City</label>
      <select
        id="city-select"
        value={selectedCity}
        onChange={(e) => onCityChange(e.target.value)}
        className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm text-paper"
      >
        <option value="">All cities</option>
        {(citiesByState[selectedState] ?? []).map((c) => (
          <option key={c.city} value={c.city}>{c.city}</option>
        ))}
      </select>
      <input
        type="search"
        aria-label="Search"
        placeholder="Search all India"
        onChange={(e) => onSearch(e.target.value)}
        className="min-h-11 w-full max-w-[260px] rounded-lg border border-[#424542] bg-ink px-3 text-sm placeholder:text-[#a6aaa1]"
      />
    </div>
  );
}
