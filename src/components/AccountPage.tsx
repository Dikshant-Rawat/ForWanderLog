'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PageFrame, PageIntro, button } from '@/components/site'
import { useAuth } from '@/hooks/useAuth'

interface AccountPageProps {
  signUp: boolean
}

export default function AccountPage({ signUp }: AccountPageProps) {
  const { signInWithGoogle, signInWithTwitter, signInWithManual, loading, error } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    await signInWithManual(email, password)
  }

  return (
    <PageFrame active={signUp ? '/signup' : '/signin'}>
      <main id="main-content" className="stage-grid grid min-h-[60vh] place-items-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-lg rounded-2xl border border-[#3d3e39] bg-[#181b1a] p-6 text-left sm:p-8">
          <PageIntro
            label={signUp ? 'New travelers' : 'Returning travelers'}
            heading={signUp ? 'Join the club' : 'Welcome back'}
            text={signUp ? 'This is where you\'ll create your ForWanderlog account.' : 'This is where you\'ll sign in to your ForWanderlog account.'}
          />

          {/* Single "Sign in" / "Create account" card */}
          <div className="mt-6 rounded-xl border border-[#59483e] bg-[#27201c] p-4">
            <h2 className="font-display text-lg font-extrabold">{signUp ? 'Create account' : 'Sign in'}</h2>
            {error && <p className="mt-2 text-sm text-coral">{error}</p>}

            <form onSubmit={handleEmailSubmit}>
              <div className="mt-4">
                <label htmlFor="email" className="block text-sm font-bold mb-2">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full min-h-11 rounded-lg border border-[#60625e] bg-ink px-3 text-sm"
                />
              </div>
              <div className="mt-4">
                <label htmlFor="password" className="block text-sm font-bold mb-2">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-11 rounded-lg border border-[#60625e] bg-ink px-3 text-sm"
                />
              </div>

              {/* Side-by-side Google + Twitter */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={loading}
                  className={button.secondary}
                >
                  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v10h7a8 8 0 1 1-14 4" />
                  </svg>
                  {loading ? 'Opening Google…' : 'Continue with Google'}
                </button>
                <button
                  type="button"
                  onClick={signInWithTwitter}
                  disabled={loading}
                  className={button.secondary}
                >
                  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.4 4.4 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 15 11 15 11s6-6 6-11a4.4 4.4 0 0 0-1.06-6.94 4.49 4.49 0 0 0-2.05-2.04A10.69 10.69 0 0 1 23 3z" />
                  </svg>
                  {loading ? 'Opening Twitter…' : 'Continue with Twitter'}
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`${button.primary} mt-3 w-full justify-center`}
              >
                {loading ? 'Please wait…' : 'Continue with email'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </PageFrame>
  )
}