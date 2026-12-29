'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

// Nav item type
type NavItem = {
  label: string
  href: string
}

// Default navigation items
const navItems: NavItem[] = [
  { label: 'Explore', href: '/explore' },
  { label: 'Travelers', href: '/travelers' },
  { label: 'Trips', href: '/trips' },
]

export default function Navbar() {
  const { user, loading } = useAuth()
  const pathname = usePathname()

  // Hide main nav links on auth pages — logo + Sign in / Sign up only
  const isOnAuthRoute =
    pathname === '/signin' || pathname === '/signup' || pathname === '/onboarding'

  if (loading) return null

  // Authenticated users: show logo + protected nav links + sign out
  if (user && !isOnAuthRoute) {
    return (
      <nav className="border-t border-[#343634] bg-[#161818] py-2">
        <div className="max-w-[1200px] mx-auto px-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href="/explore" className="font-display text-xl font-extrabold text-[var(--forwanderlog-primary, #FF6B4A)]">
              ForWanderlog
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-[#c3c3ba] hover:text-paper"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    )
  }

  // Unauthenticated or on auth routes: minimal nav — logo + Sign in / Sign up toggle
  return (
    <nav className="border-t border-[#343634] bg-[#161818] py-2">
      <div className="max-w-[1200px] mx-auto px-4 flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-display text-xl font-extrabold text-[var(--forwanderlog-primary, #FF6B4A)]">
            ForWanderlog
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/signin"
            aria-current={pathname === '/signin' ? 'page' : undefined}
            className={`min-h-11 inline-flex items-center rounded-md px-3 text-sm font-semibold hover:text-[#ff967e] ${pathname === '/signin' ? 'text-[#ff967e]' : ''}`}
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            aria-current={pathname === '/signup' ? 'page' : undefined}
            className={`min-h-11 inline-flex items-center rounded-md px-3 text-sm font-semibold hover:text-[#ff967e] ${pathname === '/signup' ? 'text-[#ff967e]' : ''}`}
          >
            Sign up
          </Link>
        </div>
      </div>
    </nav>
  )
}
