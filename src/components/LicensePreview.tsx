'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Icon, WanderLicense, variants, type Variant, type WanderProfile } from '@/components/wander-license'
import { button } from '@/components/site'

export default function LicensePreview({ traveler }: { traveler: WanderProfile }) {
  const [variant, setVariant] = useState<Variant>('default')
  const [mode, setMode] = useState<'share' | 'trips'>('share')
  const [shareLink, setShareLink] = useState('')
  const [status, setStatus] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)

  function show(mode: 'share' | 'trips') {
    setMode(mode)
    setStatus('')
    setShareLink(new URL(`/travelers/${traveler.handle}`, window.location.origin).href)
    dialog.current?.showModal()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareLink)
      setStatus('Link copied.')
    } catch {
      input.current?.select()
      setStatus('Copy the selected link manually.')
    }
  }

  return (
    <>
      <div className="mx-auto mt-6 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-xl border border-[#343634] bg-[#161818] p-1" role="group" aria-label="License layout">
        {variants.map(item => <button key={item.id} type="button" aria-pressed={variant === item.id} onClick={() => setVariant(item.id)} className={`flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-bold sm:px-3 ${variant === item.id ? 'bg-paper text-ink' : 'text-[#bebeb5] hover:bg-[#272929]'}`}><Icon name={item.icon} size={16} />{item.label}</button>)}
      </div>
      <div className="mx-auto mt-8 grid min-h-[min(calc((100vw-2rem)*.625),400px)] w-full max-w-[640px] place-items-center text-left" aria-label="License preview">
        <WanderLicense data={traveler} variant={variant} onShare={() => show('share')} onTrips={() => show('trips')} />
      </div>
      <button type="button" onClick={() => show('share')} className={`${button.primary} mx-auto mt-6 flex w-fit cursor-pointer`}><Icon name="share" size={17} /> Share license</button>
      <dialog ref={dialog} aria-labelledby="license-dialog-title" className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[440px] rounded-2xl border border-[#535450] bg-[#191b1c] p-5 text-left text-paper backdrop:bg-black/75">
        <div className="flex items-center justify-between gap-3"><h2 id="license-dialog-title" className="font-display text-2xl font-extrabold">{mode === 'share' ? 'Share this license' : `${traveler.full_name.split(' ')[0]}'s trips`}</h2><button autoFocus type="button" aria-label="Close dialog" onClick={() => dialog.current?.close()} className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-[#343636]"><Icon name="close" /></button></div>
        {mode === 'share' ? <><label htmlFor="license-link" className="mt-2 block text-sm font-bold">Profile link</label><input id="license-link" readOnly ref={input} value={shareLink} className="mt-2 min-h-11 w-full rounded-lg border border-[#60625e] bg-ink px-3 text-sm" /><button type="button" onClick={copy} className={`${button.primary} mt-3 cursor-pointer`}><Icon name="copy" size={17} />Copy link</button><p className="mt-2 text-sm" aria-live="polite">{status}</p></> : <ul className="mt-3 divide-y divide-[#373a3a]">{traveler.trips.map(trip => <li key={trip.city} className="py-3"><Link className="flex min-h-11 items-center justify-between gap-2 font-bold text-[#ff967e] hover:text-paper" href={`/trips/${trip.city.toLowerCase()}`}>{trip.city}, {trip.country}<Icon name="arrow" size={17} /></Link><p className="text-sm text-[#bfbfb6]">{trip.note}</p></li>)}</ul>}
      </dialog>
    </>
  )
}