import Link from 'next/link'
import { PageFrame, PageIntro, button } from '@/components/site'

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
            <h2 className="font-display text-lg font-extrabold">Google sign-in isn't available yet</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#e1d2c4]">Google hasn't been connected. You can still browse travelers, read trip notes, and explore the map without an account.</p>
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