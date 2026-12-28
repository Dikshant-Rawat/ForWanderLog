import { distance, type Category, type Place } from '@/lib/places';

type MapElement = {
  id: number; type: string; lat?: number; lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const latText = params.get('lat')
  const lonText = params.get('lon')
  const lat = Number(latText)
  const lon = Number(lonText)
  if (!latText?.trim() || !lonText?.trim() || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 85 || Math.abs(lon) > 180) {
    return Response.json({ error: 'Invalid map coordinates.' }, { status: 400 })
  }

  const center = { lat: Number(lat.toFixed(3)), lon: Number(lon.toFixed(3)) }
  const around = `around:2000,${center.lat},${center.lon}`
  const query = `[out:json][timeout:8];(nwr(${around})["name"]["amenity"~"^(cafe|restaurant|fast_food)$"];nwr(${around})["name"]["tourism"~"^(museum|attraction|gallery|viewpoint)$"];nwr(${around})["name"]["leisure"~"^(park|garden|nature_reserve)$"];);out center 250;`

  const upstream = new URL('https://overpass.kumi.systems/api/interpreter')
  upstream.searchParams.set('data', query)
  try {
    const response = await fetch(upstream, { signal: AbortSignal.timeout(11500), next: { revalidate: 900 } })
    if (!response.ok) throw new Error('Map data unavailable')
    const data: { elements?: MapElement[] } = await response.json()
    if (!Array.isArray(data.elements)) throw new Error('Invalid map data')
    const places = data.elements.flatMap((entry): Place[] => {
      const tags = entry.tags
      const location = entry.center ?? entry
      if (!tags?.name || typeof location.lat !== 'number' || typeof location.lon !== 'number') return []
      const category: Category = tags.amenity === 'cafe' ? 'cafes' : tags.amenity ? 'food' : tags.leisure ? 'outdoors' : 'sights'
      return [{ id: `${entry.type}-${entry.id}`, name: tags.name, category, lat: location.lat, lon: location.lon, detail: tags['addr:street'] ?? '' }]
    }).sort((a, b) => distance(center, a) - distance(center, b))
    const unique = places.filter((place, index) => places.findIndex(other => other.name === place.name && distance(other, place) < .08) === index)
    return Response.json({ places: unique })
  } catch {
    return Response.json({ error: 'Live place data is temporarily unavailable. Try again or open OpenStreetMap.' }, { status: 503 })
  }
}
