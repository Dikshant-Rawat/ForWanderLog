'use client'

import { useEffect, useState } from 'react'
import { button } from '@/components/site'
import { Icon } from '@/components/wander-license'
import { categories, delhi, delhiGuide, distance, type Category, type Place, type Point } from '@/lib/places'

const filterList = [{ id: 'all', label: 'All places' }, ...categories] as const
type Filter = 'all' | Category

function osmLink(point: Point, zoom: number) {
  return `https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lon}#map=${zoom}/${point.lat}/${point.lon}`
}

export default function MapExplorer() {
  const [category, setCategory] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [center, setCenter] = useState<Point>(delhi)
  const [personal, setPersonal] = useState(false)
  const [places, setPlaces] = useState(delhiGuide)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const [zoom, setZoom] = useState(15)

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('category')
    const matched = filterList.find(filter => filter.id === requested)
    if (matched) setCategory(matched.id)
  }, [])

  const visible = places.filter(place => (category === 'all' || category === place.category)
    && `${place.name} ${place.detail}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => distance(center, a) - distance(center, b))
  const selected = visible.find(place => place.id === selectedId) ?? visible[0]
  const mapCenter = selected ?? center
  const span = .024 * 2 ** (15 - zoom)
  const lonSpan = span / Math.max(.13, Math.cos(mapCenter.lat * Math.PI / 180))
  const bbox = [Math.max(-180, mapCenter.lon - lonSpan), Math.max(-85, mapCenter.lat - span), Math.min(180, mapCenter.lon + lonSpan), Math.min(85, mapCenter.lat + span)].join(',')
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${mapCenter.lat}%2C${mapCenter.lon}`

  function reset() {
    setCenter(delhi)
    setPlaces(delhiGuide)
    setPersonal(false)
    setSelectedId(null)
    setStatus('')
    setZoom(15)
  }

  function locate() {
    if (!navigator.geolocation) { setStatus('Location isn\'t available in this browser. You can still browse the Delhi guide.'); return }
    setPending(true)
    setStatus('Waiting for location permission…')
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const point = { lat: Number(coords.latitude.toFixed(3)), lon: Number(coords.longitude.toFixed(3)) }
      setCenter(point)
      setPersonal(true)
      setPlaces([])
      setSelectedId(null)
      setStatus('Looking up nearby places…')
      try {
        const response = await fetch(`/api/nearby?lat=${point.lat}&lon=${point.lon}`)
        const data = await response.json() as { places?: Place[] }
        if (!response.ok || !Array.isArray(data.places)) throw new Error('Places unavailable')
        setPlaces(data.places)
        setStatus(data.places.length ? '' : 'No named places found within about 2 km.')
      } catch {
        setStatus('Live place data is unavailable right now. Try again or open this area in OpenStreetMap.')
      } finally {
        setPending(false)
      }
    }, () => {
      setPending(false)
      setStatus('Couldn\'t get your location. Check your browser\'s permissions or keep exploring the current map.')
    }, { timeout: 9000, maximumAge: 300000 })
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-label="Place categories" role="group" className="flex flex-wrap gap-2">
          {filterList.map(filter => <button type="button" key={filter.id} aria-pressed={filter.id === category} onClick={() => {setCategory(filter.id); setSelectedId(null)}} className={`min-h-11 cursor-pointer rounded-lg border px-3 text-sm font-bold ${filter.id === category ? 'border-paper bg-paper text-ink' : 'border-[#424542] bg-[#161919] text-paper hover:border-coral'}`}>{filter.label}</button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {personal && <button disabled={pending} type="button" onClick={reset} className={`${button.secondary} cursor-pointer disabled:cursor-wait`}>Delhi guide</button>}
          <button disabled={pending} type="button" onClick={locate} className={`${button.primary} cursor-pointer disabled:cursor-wait`}><Icon name="pin" size={17} /> Use my location</button>
        </div>
      </div>
      <p className="mt-3 min-h-5 text-sm text-[#c4c6bd]" aria-live="polite">{status || (personal ? 'Live places within about 2 km of your approximate location.' : 'Curated Delhi guide. Use your location to look up places near you.')}</p>
      <div className="mt-4 grid overflow-hidden rounded-2xl border border-[#363834] bg-[#141717] lg:grid-cols-[minmax(290px,355px)_minmax(0,1fr)]">
        <div className="min-w-0 lg:border-r lg:border-[#363834]">
          <div className="border-b border-[#343734] p-4"><label htmlFor="place-search" className="text-sm font-bold">Search {personal ? 'nearby' : 'the Delhi guide'}</label><input id="place-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Name or street" className="mt-2 min-h-11 w-full rounded-lg border border-[#52544f] bg-ink px-3 text-sm placeholder:text-[#a6aaa1]" /></div>
          <p className="px-4 pt-3 text-sm text-[#bfbfb7]" aria-live="polite">{pending ? 'Checking for places…' : `${visible.length} ${visible.length === 1 ? 'place' : 'places'} \u00b7 ${personal ? 'Near you' : 'New Delhi, India'}`}</p>
          <ul className="max-h-[310px] overflow-y-auto p-2 sm:max-h-[383px]">
            {visible.map(place => {
              const tag = categories.find(item => item.id === place.category)!
              const km = distance(center, place)
              return (
                <li key={place.id}>
                  <button type="button" aria-pressed={selected?.id === place.id} onClick={() => setSelectedId(place.id)} className={`flex min-h-[58px] w-full cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-left ${selected?.id === place.id ? 'border-[#6e5147] bg-[#2a2421]' : 'border-transparent hover:bg-[#222626]'}`}>
                    <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-md font-mono text-lg text-ink ${tag.color}`}>{tag.mark}</span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-bold break-words">{place.name}</span><span className="block text-sm text-[#bcbeb3]">{place.detail || tag.label}</span></span>
                    <span className="shrink-0 text-xs text-[#d0ccc4]">{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>
                  </button>
                </li>
              )
            })}
            {!visible.length && !pending && <li className="p-3 text-sm text-[#bcbeb3]">No matching places. Try another category or clear the search.</li>}
          </ul>
        </div>
        <div className="relative flex min-h-[355px] min-w-0 flex-col bg-[#282e26] lg:min-h-[520px]">
          <iframe title={`OpenStreetMap of ${selected?.name ?? (personal ? 'your area' : 'New Delhi')}`} src={map} referrerPolicy="no-referrer" className="min-h-[310px] w-full flex-1 border-0 lg:min-h-[470px]" />
          <div className="absolute top-3 right-3 grid gap-1">
            <button type="button" onClick={() => setZoom(value => Math.min(value + 1, 18))} disabled={zoom === 18} aria-label="Zoom in" className="grid size-11 cursor-pointer place-items-center rounded-lg border border-[#626761] bg-ink text-xl text-paper disabled:cursor-default disabled:text-[#8e9088]">+</button>
            <button type="button" onClick={() => setZoom(value => Math.max(value - 1, 11))} disabled={zoom === 11} aria-label="Zoom out" className="grid size-11 cursor-pointer place-items-center rounded-lg border border-[#626761] bg-ink text-xl text-paper disabled:cursor-default disabled:text-[#8e9088]">−</button>
          </div>
          <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 border-t border-[#424642] bg-[#161919] px-3 text-sm"><span className="font-semibold">{selected?.name ?? (personal ? 'Your area' : 'New Delhi')}</span><a className="flex min-h-11 items-center gap-1 text-[#ff967e] hover:text-paper" href={osmLink(mapCenter, zoom)} target="_blank" rel="noreferrer">Open in OpenStreetMap ↗</a></div>
        </div>
      </div>
    </div>
  )
}