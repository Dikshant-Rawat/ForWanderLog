'use client'

import Image from 'next/image'
import { useEffect, useId, useState } from 'react'
import { Icon } from './Icon'

export type IconName = 'compass' | 'share' | 'card' | 'compact' | 'spark' | 'arrow' | 'pin' | 'close' | 'check' | 'copy'

export type WanderProfile = {
  member_number: number
  avatar_url: string
  full_name: string
  handle: string
  home_base: string
  joined_at: string
  city_count: number
  vibe_tag: string
  travel_style: string
  badges: { type: 'community' | 'local'; label: string }[]
  trips: { city: string; country: string; note: string }[]
}

export const variants = [
  { id: 'default', label: 'Default', icon: 'card' },
  { id: 'compact', label: 'Compact', icon: 'compact' },
  { id: 'interactive', label: 'Interactive', icon: 'spark' },
] as const
export type Variant = typeof variants[number]['id']

const memberNumber = (number: number) => String(number).padStart(4, '0')
const shareCode = (number: number) => `WL-${memberNumber(number)}`

function Paperclip() {
  const gradient = useId()
  const shape = 'M19 53 42 22C54 6 36-7 25 6L5 33C-6 48 10 61 21 47l18-25c7-9-3-16-9-8L13 37'
  return (
    <svg aria-hidden="true" viewBox="-4 -5 58 68" className="pointer-events-none absolute -top-[1.42em] -left-[0.6em] z-20 h-[4.25em] w-[3.6em] -rotate-13 drop-shadow-[1px_4px_3px_#0008]">
      <defs><linearGradient id={gradient} x1="0%" y1="0%" x2="95%" y2="35%"><stop stopColor="#595955" /><stop offset=".35" stopColor="#efeee4" /><stop offset=".54" stopColor="#a7a69b" /><stop offset=".75" stopColor="#fffdf3" /><stop offset="1" stopColor="#686864" /></linearGradient></defs>
      <path d={shape} fill="none" stroke="#3c3b35" strokeWidth="4.8" strokeLinecap="round" />
      <path d={shape} fill="none" stroke={`url(#${gradient})`} strokeWidth="3.25" strokeLinecap="round" />
    </svg>
  )
}

function Portrait({ data, compact = false, onPhotoSelect }: { data: WanderProfile; compact?: boolean; onPhotoSelect?: (file: File) => void }) {
  const [failed, setFailed] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const src = preview ?? data.avatar_url

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setError('Use JPG, PNG or WebP')
    if (file.size > 5 * 1024 * 1024) return setError('Max size 5 MB')
    setError('')
    setFailed(false)
    setPreview(URL.createObjectURL(file))
    onPhotoSelect?.(file)
  }

  return (
    <div className={`relative z-10 border border-[#9b8c76] bg-[#fff9ed] shadow-[0_3px_7px_#44311e38] ${compact ? 'h-[5.1em] w-[4.8em] shrink-0 p-[0.24em]' : 'h-[10.9em] w-full -rotate-2 p-[0.33em]'}`}>
      <div className="grid size-full place-items-center overflow-hidden bg-[#d6bb9b] font-display text-[1.6em] font-extrabold text-[#533a29]">
        {src && !failed
          ? <Image src={src} unoptimized={Boolean(preview)} alt={`Portrait of ${data.full_name}`} width={300} height={300} onError={() => setFailed(true)} className="size-full object-cover object-center sepia-[.1]" />
          : <span aria-label={`Initials for ${data.full_name}`}>{data.full_name.split(/\s+/).slice(0, 2).map(part => part[0]).join('')}</span>}
      </div>
      {onPhotoSelect && (
        <label className="absolute inset-[0.33em] flex cursor-pointer items-end justify-center focus-within:outline-2 focus-within:outline-[#a73925] print:hidden">
          <span role="status" className="mb-[.6em] bg-[#fff9ed]/90 px-[.6em] py-[.3em] text-[.68em] font-bold tracking-[.12em] text-[#902d1f] uppercase">{error || (src && !failed ? 'Change photo' : '+ Add photo')}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} aria-label="Upload profile photo" className="sr-only" />
        </label>
      )}
      <Paperclip />
    </div>
  )
}

function Contours() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 260" className="pointer-events-none absolute -right-[2em] bottom-[-1em] w-[22em] text-[#956f49] opacity-[.20]">
      <g fill="none" stroke="currentColor" strokeWidth=".8">
        {Array.from({ length: 15 }, (_, i) => <path key={i} transform={`translate(${153 - i * 11},${119 - i * 8}) scale(${.11 + i * .072})`} d="M145 16c44-19 73 3 90 28 19 27 73 22 77 59 5 42-36 58-61 72-30 18-37 66-83 75-43 8-60-34-87-48-35-18-73-13-78-50-4-35 42-46 65-68 20-19 33-50 77-68Z" />)}
      </g>
    </svg>
  )
}

function CommunityStamp({ label }: { label: string }) {
  const top = useId()
  const bottom = useId()
  const words = label.trim().split(/\s+/)
  const split = Math.ceil(words.length / 2)
  return (
    <svg aria-label={label} role="img" viewBox="0 0 110 110" className="absolute -top-[1.75em] -right-[0.1em] z-10 w-[6.75em] rotate-[-14deg] text-[#536f93] opacity-80 mix-blend-multiply">
      <defs><path id={top} d="M16 57a39 39 0 0 1 78 0" /><path id={bottom} d="M16 56a39 39 0 0 0 78 0" /></defs>
      <g fill="none" stroke="currentColor">
        <circle cx="55" cy="55" r="51" strokeWidth="2.5" strokeDasharray="51 1 12 1" /><circle cx="55" cy="55" r="47" strokeWidth=".8" strokeDasharray="2 1" /><circle cx="55" cy="55" r="29" strokeWidth="1.2" />
        <path d="M55 34v42M34 55h42M42 42l26 26m0-26L42 68" strokeWidth=".8" />
        <path d="m64 45-4 15-14 5 5-14 13-6Z" fill="currentColor" /><circle cx="55" cy="55" r="2.2" fill="#f4efe6" />
      </g>
      <g fill="currentColor" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1.25">
        <text><textPath href={`#${top}`} startOffset="50%">{words.slice(0, split).join(' ').toUpperCase()}</textPath></text>
        <text><textPath href={`#${bottom}`} startOffset="50%">{words.slice(split).join(' ').toUpperCase()}</textPath></text>
        <text x="14" y="59">✦</text><text x="95" y="59">✦</text>
      </g>
    </svg>
  )
}

const barcodePatterns: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
  W: 'wwwnnnnnn', L: 'nnwnnnnww', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn',
}

function Barcode({ code }: { code: string }) {
  let position = 10
  const bars = [...`*${code}*`].flatMap(char => {
    const items = [...barcodePatterns[char]].map((line, index) => {
      const width = line === 'w' ? 2.4 : 1
      const x = position
      position += width
      return index % 2 === 0 ? <rect key={x} x={x} width={width} height="22" /> : null
    })
    position += 1
    return items
  })
  return <svg aria-hidden="true" className="block h-[1.25em] w-[8.65em] fill-current" viewBox={`0 0 ${position + 9} 22`} preserveAspectRatio="none">{bars}</svg>
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><dt className="text-[.64em] tracking-[.13em] text-[#49443c] uppercase">{label}</dt><dd title={value} className="mt-[.11em] truncate text-[1.03em] leading-tight font-bold uppercase">{value}</dd></div>
}

export function WanderLicense({ data, variant = 'default', onShare, onTrips, onPhotoSelect, fill = false }: {
  data: WanderProfile; variant?: Variant; onShare: () => void; onTrips: () => void; onPhotoSelect?: (file: File) => void; fill?: boolean
}) {
  const number = memberNumber(data.member_number)
  const code = shareCode(data.member_number)
  const community = data.badges.find(badge => badge.type === 'community')
  const local = data.badges.find(badge => badge.type === 'local')
  const interactive = variant === 'interactive'
  const joins = data.joined_at.slice(0, 4)

  if (variant === 'compact') return (
    <article aria-label={`Wander License for ${data.full_name}`} className="relative mx-auto w-full max-w-[640px]" style={{ containerType: 'inline-size' }}>
      <div className="relative flex items-center gap-[1.05em] rounded-[1em] border-[3px] border-ink bg-paper px-[1.15em] py-[1.15em] font-mono text-[clamp(11px,2.5cqw,16px)] text-ink shadow-[0_20px_54px_#0009]">
        <div className="paper-grain pointer-events-none absolute inset-0 rounded-[inherit]" />
        <Portrait key={data.avatar_url} data={data} compact />
        <div className="z-10 min-w-0 flex-1">
          <div className="font-display text-[1.22em] leading-tight font-extrabold tracking-[-.05em] uppercase">Wander License <span className="whitespace-nowrap text-[#ac301b]">#{number}</span></div>
          <p className="mt-[.35em] truncate text-[1em]">@{data.handle}</p>
        </div>
        <div className="z-10 max-w-[30%] rotate-3 border-2 border-[#a63422] px-[.42em] py-[.22em] text-center font-stamp text-[1.35em] leading-none break-words text-[#9a2e1c] uppercase">{data.vibe_tag}</div>
      </div>
    </article>
  )

  return (
    <article aria-label={`Wander License for ${data.full_name}`} className={`relative mx-auto w-full ${fill ? '' : 'max-w-[640px]'}`} style={{ containerType: 'inline-size' }}>
      <div
        className={`group relative aspect-[8/5] w-full rounded-[1em] border-[.1875em] border-ink bg-paper px-[1.25em] pt-[.88em] pb-[.8em] font-mono text-[2.5cqw] text-ink shadow-[0_22px_56px_#000a] ${interactive ? 'motion-safe:rotate-[var(--tilt)] motion-safe:transition-[rotate,translate,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 motion-safe:hover:rotate-0 motion-safe:focus-within:rotate-0 hover:shadow-[0_26px_62px_#000c]' : ''}`}
        style={{ '--tilt': `${((data.member_number * 7) % 31 - 15) / 10}deg` } as React.CSSProperties}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"><Contours /><div className="paper-grain absolute inset-0" /></div>
        <div className="relative flex h-full flex-col">
          <header className="flex items-end justify-between gap-[.8em] border-b-2 border-ink pb-[.58em]">
            <div className="min-w-0">
              <p className="mb-[.32em] flex items-center gap-[.6em] text-[.62em] font-bold tracking-[.15em] uppercase"><span aria-hidden="true" className="text-[#a73925]">✦</span> ForWanderlog Travel Bureau</p>
              <h2 className="whitespace-nowrap font-display text-[1.8em] leading-[.93] font-extrabold tracking-[-.075em] uppercase">Wander License</h2>
            </div>
            <div className="shrink-0 border-l border-ink/35 pl-[.85em] text-right">
              <div className="text-[.61em] tracking-[.13em] whitespace-nowrap uppercase">License No.</div>
              <div className="font-stamp text-[2.23em] leading-[.95] text-[#b33a25]"><span className="mr-[.09em] text-[.63em]">#</span>{number}</div>
            </div>
          </header>

          <section aria-label="Traveler details" className="grid min-h-0 flex-1 grid-cols-[10.65em_minmax(0,1fr)] gap-[1.15em] pt-[.83em]">
            <div className="min-w-0 pt-[.2em]">
              <Portrait key={data.avatar_url} data={data} onPhotoSelect={onPhotoSelect} />
              <div className="mt-[.28em] text-center">
                <div title={data.full_name} className="truncate border-b border-[#302e28]/65 font-script text-[1.65em] leading-[.98] font-semibold text-[#2c3e50]">{data.full_name}</div>
                <div className="mt-[.28em] text-[.56em] tracking-[.18em] text-[#49443c] uppercase">Signature of holder</div>
              </div>
            </div>
            <div className="relative min-w-0 border-l border-ink/30 pl-[.95em]">
              <dl>
                <div className="mr-[6.4em]"><Field label="Full name" value={data.full_name} /></div>
                <div className="mt-[.32em] mr-[6.4em]"><Field label="Handle" value={`@${data.handle}`} /></div>
                <div className="mt-[.48em] grid grid-cols-[1.2fr_.72fr_1fr] gap-[.32em] border-y border-dashed border-ink/45 py-[.39em]">
                  <Field label="Home base" value={data.home_base} />
                  <Field label="Since" value={joins} />
                  <Field label="Stamps" value={`${data.city_count} cities`} />
                </div>
              </dl>
              {community && <CommunityStamp label={community.label} />}
              <div className="relative mt-[.57em]">
                <p className="text-[.6em] tracking-[.14em] text-[#49443c] uppercase">Traveler archetype</p>
                <p title={data.vibe_tag} className="max-w-[72%] -rotate-2 truncate font-stamp text-[2.77em] leading-[1.03] tracking-[.018em] text-[#262320] uppercase">{data.vibe_tag}</p>
                {local && <span title={local.label} className="absolute right-[.05em] -bottom-[.28em] w-[5.15em] rotate-10 border-[.14em] border-double border-[#963f2b] px-[.2em] py-[.08em] text-center font-stamp text-[.9em] leading-[.9] tracking-[.06em] text-[#963f2b] uppercase mix-blend-multiply">{local.label}</span>}
              </div>
            </div>
          </section>

          <footer className="relative mt-[.45em] flex min-h-[2.98em] items-center gap-[1.15em] border-t-[.12em] border-ink pt-[.42em]">
            <button type="button" onClick={onShare} aria-label={`Share profile, code ${code}`} className="relative -my-[.25em] flex min-h-11 shrink-0 cursor-pointer flex-col items-center justify-center rounded-sm max-sm:min-h-0 max-sm:after:absolute max-sm:after:left-0 max-sm:after:h-11 max-sm:after:w-full lg:hover:text-[#a9321f]">
              <Barcode code={code} /><span className="mt-[.13em] text-[.53em] tracking-[.24em]">{code}</span>
            </button>
            <div className={`${interactive ? 'pr-[7.45em]' : ''} min-w-0 flex-1 border-l border-ink/40 pl-[.78em]`}>
              <p className="text-[.58em] tracking-[.14em] text-[#49443c] uppercase">Travel style</p>
              <p title={data.travel_style} className="mt-[.1em] truncate text-[.85em] font-bold uppercase">{data.travel_style}</p>
            </div>
            {interactive ? (
              <button type="button" onClick={onTrips} className="absolute right-0 bottom-[-.3em] grid min-h-11 cursor-pointer items-center rounded-sm text-[.83em] font-bold text-[#902d1f] transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100">
                <span className="rotate-[-4deg] border-2 border-current px-[.45em] py-[.27em] uppercase">View trips ↗</span>
              </button>
            ) : <span aria-hidden="true" className="ml-auto text-[1.4em] leading-none text-[#a73925]">✦</span>}
          </footer>
        </div>
      </div>
    </article>
  )
}