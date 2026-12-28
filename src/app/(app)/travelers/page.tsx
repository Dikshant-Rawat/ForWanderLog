/**
 * /travelers — Traveler registry page.
 */

import Image from 'next/image';
import Link from 'next/link';
import { PageFrame, PageIntro, button, kicker } from '@/components/site';
import { Icon } from '@/components/wander-license';
import { featuredTraveler as traveler } from '@/lib/featured-traveler';

export const metadata = { title: 'Traveler registry · ForWanderlog' };

export default function TravelersPage() {
  return (
    <PageFrame active="/travelers">
      <main id="main-content" className="stage-grid px-4 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-[1260px]">
          <PageIntro
            label="The traveler registry"
            heading="Meet the wanderers"
            text="Get to know the people behind the routes. Each Wander License shows where a traveler calls home and how they like to explore."
          />
          <section aria-label="Featured traveler" className="mt-8 grid max-w-3xl overflow-hidden rounded-2xl border border-[#645846] bg-paper text-ink sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="relative min-h-[230px] bg-[#a36c50]">
              <Image
                src={traveler.avatar_url || '/images/travelers/default.jpg'}
                alt={`Portrait of ${traveler.full_name}`}
                fill
                sizes="(min-width: 640px) 310px, 96vw"
                className="object-cover object-[center_37%]"
              />
            </div>
            <div className="relative p-6 sm:p-8">
              <div className="paper-grain pointer-events-none absolute inset-0" />
              <p className={`${kicker} text-[#963a25]`}>Sample license / #{String(traveler.member_number).padStart(4, '0')}</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.3rem)] leading-none font-extrabold tracking-[-.07em]">{traveler.full_name}</h2>
              <p className="mt-2 text-sm font-semibold text-[#504940]">@{traveler.handle} · {traveler.home_base}</p>
              <p className="mt-4 text-base">{traveler.travel_style}</p>
              <Link className={`${button.primary} mt-5`} href={`/travelers/${traveler.handle}`}>
                View license <Icon name="arrow" size={17} />
              </Link>
            </div>
          </section>
        </div>
      </main>
    </PageFrame>
  );
}