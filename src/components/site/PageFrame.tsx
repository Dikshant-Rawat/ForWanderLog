'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Icon } from '@/components/wander-license'

export const kicker = 'font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase'
export const title = 'font-display text-[clamp(2.65rem,7vw,5rem)] leading-[.96] font-extrabold tracking-[-.075em]'
const base = 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition-colors'
export const button = {
  primary: `${base} bg-coral text-ink hover:bg-[#ff8d73]`,
  secondary: `${base} border border-[#72706a] bg-[#121515] text-paper hover:border-coral hover:text-[#ff967e]`,
}
const pages = [{ label: 'Home', href: '/' }, { label: 'Explore map', href: '/map' }, { label: 'Travelers', href: '/travelers' }, { label: 'Trips', href: '/trips' }]

export function PageFrame({ children, active }: { children: ReactNode; active?: string }) {
  const pathname = usePathname()
  // Hide the main nav links on auth pages (signin/signup) — logo + Sign in/Sign up only
  const hideNavLinks = pathname === '/signin' || pathname === '/signup'

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-paper focus:p-3 focus:text-ink">Skip to content</a>
      <header className="border-b border-[#2a2d2c]">
        <div className="mx-auto flex min-h-[71px] max-w-[1324px] flex-wrap items-center justify-between gap-x-3 px-4 sm:px-8 lg:flex-nowrap">
          <Link href="/" className="flex min-h-12 items-center gap-2 rounded-sm py-2.5"><span className="grid size-8 place-items-center rounded-[9px] bg-coral text-ink"><Icon name="compass" size={23} /></span><span className="font-display text-[19px] font-extrabold tracking-[-.06em] sm:text-[23px]">ForWanderlog<span className="text-coral">.</span></span></Link>
          {!hideNavLinks && (
            <nav aria-label="Main navigation" className="order-last flex w-full flex-wrap items-center gap-x-1 border-t border-[#272a29] lg:order-none lg:w-auto lg:gap-x-2 lg:border-0">
              {pages.map(page => <Link key={page.href} href={page.href} aria-current={page.href === active ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold sm:px-3 ${page.href === active ? 'bg-[#242525] text-[#ff9a83]' : 'text-[#c3c3ba] hover:bg-[#1e2020] hover:text-paper'}`}>{page.label}</Link>)}
            </nav>
          )}
          <div className="flex items-center gap-1.5 py-2 sm:gap-2">
            <Link href="/signin" aria-current={active === '/signin' ? 'page' : undefined} className="inline-flex min-h-11 items-center rounded-md px-1.5 text-sm font-semibold hover:text-[#ff967e] sm:px-3">Sign in</Link>
            <Link href="/signup" aria-current={active === '/signup' ? 'page' : undefined} className={`${button.primary} px-2.5 sm:px-4`}>Sign up</Link>
          </div>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-[#2a2d2c]">
        <div className="mx-auto flex min-h-16 max-w-[1324px] flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-xs tracking-wide text-[#bdbdb4] uppercase sm:px-8"><span className="flex items-center gap-2"><span className="text-coral"><Icon name="compass" size={17} /></span> ForWanderlog Travel Bureau</span><span>Made for the curious.</span></div>
      </footer>
    </div>
  )
}

export function PageIntro({ label, heading, text }: { label: string; heading: string; text: string }) {
  return <div className="text-left"><p className={kicker}>✦ &nbsp; {label}</p><h1 className="mt-3 break-words font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.05] font-extrabold tracking-[-.05em]">{heading}<span className="text-coral">.</span></h1><p className="mt-4 max-w-2xl text-base leading-relaxed text-[#bdbdb4]">{text}</p></div>
}