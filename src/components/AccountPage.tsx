'use client'

import Link from 'next/link'
import { PageFrame, PageIntro, button } from '@/components/site'
import { useAuth } from '@/hooks/useAuth'

function GoogleSignInButton({ onSignedIn }: { onSignedIn?: () => void }) {
  const { signInWithGoogle, loading, error } = useAuth()

  return (
    <div>
      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={loading}
        className={`${button.secondary} w-full justify-center`}
      >
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v10h7a8 8 0 1 1-14 4" />
        </svg>
        {loading ? 'Opening Google…' : 'Continue with Google'}
      </button>
      {error && <p className="mt-2 text-sm text-coral">{error}</p>}
    </div>
  )
}

export default function AccountPage({ signUp }: { signUp: boolean }) {
  return (
    <PageFrame active={signUp ? '/signup' : '/signin'}>
      <main id="main-content" className="stage-grid grid min-h-[60vh] place-items-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-lg rounded-2xl border border-[#3d3e39] bg-[#181b1a] p-6 text-left sm:p-8">
          <PageIntro
            label={signUp ? 'New travelers' : 'Returning travelers'}
            heading={signUp ? 'Join the club' : 'Welcome back'}
            text={signUp ? 'This is where you\'ll create your ForWanderlog account.' : 'This is where you\'ll sign in to your ForWanderlog account.'}
          />
          <div className="mt-6 rounded-xl border border-[#59483e] bg-[#27201c] p-4">
            <h2 className="font-display text-lg font-extrabold">Sign in with Google</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#e1d2c4]">
              Your Wander License is tied to your Google account. First time? We\'ll ask you to pick a username after sign-in.
            </p>
          </div>
          <div className="mt-5">
            <GoogleSignInButton />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href="/map" className={button.primary}>Explore as a guest</Link>
            <Link href={signUp ? '/signin' : '/signup'} className={button.secondary}>{signUp ? 'Go to sign in' : 'Go to sign up'}</Link>
          </div>
        </div>
      </main>
    </PageFrame>
  )
}
