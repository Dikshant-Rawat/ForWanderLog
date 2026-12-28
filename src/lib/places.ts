export const categories = [
  { id: 'cafes', label: 'Cafés', mark: '☕', color: 'bg-[#f2c493]' },
  { id: 'food', label: 'Food', mark: '✦', color: 'bg-[#f58f75]' },
  { id: 'sights', label: 'Sights', mark: '◎', color: 'bg-[#c6b8ed]' },
  { id: 'outdoors', label: 'Outdoors', mark: '↟', color: 'bg-[#c0d29b]' },
] as const

export type Category = (typeof categories)[number]['id']
export type Point = { lat: number; lon: number }
export type Place = Point & { id: string; name: string; category: Category; detail: string }
export const delhi = { lat: 28.608, lon: 77.222 }

// The launch guide is bundled so the map is useful before location is granted.
export const delhiGuide: Place[] = [
  { id: 'kc', name: 'Khan Market', category: 'cafes', detail: 'A market lane with cafés and bakeries', lat: 28.6004, lon: 77.2272 },
  { id: 'ict', name: 'Indian Coffee House', category: 'cafes', detail: 'Terrace coffee near Connaught Place', lat: 28.6302, lon: 77.2187 },
  { id: 'bm', name: 'Bengali Market', category: 'food', detail: 'Chaat, sweets and neighborhood stalls', lat: 28.627, lon: 77.2318 },
  { id: 'ig', name: 'India Gate', category: 'sights', detail: 'A landmark on Kartavya Path', lat: 28.6129, lon: 77.2295 },
  { id: 'ag', name: 'Agrasen Ki Baoli', category: 'sights', detail: 'Historic stone stepwell', lat: 28.6261, lon: 77.2249 },
  { id: 'lg', name: 'Lodhi Garden', category: 'outdoors', detail: 'Garden paths and historic tombs', lat: 28.5932, lon: 77.2197 },
  { id: 'np', name: 'Nehru Park', category: 'outdoors', detail: 'Lawns and walking trails in Chanakyapuri', lat: 28.5908, lon: 77.1953 },
]

export function distance(origin: Point, target: Point) {
  const rad = Math.PI / 180
  const a = Math.sin((target.lat - origin.lat) * rad / 2) ** 2
    + Math.cos(origin.lat * rad) * Math.cos(target.lat * rad) * Math.sin((target.lon - origin.lon) * rad / 2) ** 2
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)))
}