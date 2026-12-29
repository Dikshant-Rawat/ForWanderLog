import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/wander-license';
import { PageFrame, button, kicker } from '@/components/site';
import { fieldNotes } from '@/lib/featured-traveler';
import Navbar from '@/components/site/Navbar';

export default function HomePage() {
  return (
    <PageFrame active="/">
      <Navbar />
      <main id="main-content" className="px-4 pt-6 pb-14 sm:px-8 sm:pt-8">
        <div className="mx-auto max-w-[1260px]">
          <section className="relative isolate flex min-h-[510px] items-end overflow-hidden rounded-[22px] border border-[#42372e] bg-[#3b2921] sm:min-h-[530px] sm:items-center">
            <Image src="/assets/wander-stepwell.webp" alt="A sandstone stepwell in late afternoon light" fill priority sizes="(min-width: 1324px) 1260px, 100vw" className="-z-20 object-cover object-[63%_center]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0b0d0ef7_6%,#0b0d0e80_53%,#0b0d0e18_100%)] sm:bg-[linear-gradient(90deg,#0b0d0ef2_0%,#0b0d0edc_27%,#0b0d0e85_51%,#0b0d0e15_100%)]" />
            <div className="absolute top-5 right-5 grid size-[82px] rotate-10 place-items-center rounded-full border-2 border-dashed border-[#ffd5b3] text-center font-mono text-xs leading-tight font-bold tracking-wide text-[#ffe5cf] uppercase sm:top-8 sm:right-8 sm:size-[100px]">
              <span>Field guide<br /><span className="text-lg">01</span><br />India</span>
            </div>
            <div className="w-full max-w-[690px] p-6 pb-9 sm:p-12 lg:p-15">
              <p className={kicker}>✦ &nbsp; The independent travel club</p>
              <h1 className="mt-4 font-display text-[clamp(3.15rem,7.35vw,7rem)] leading-[.88] font-extrabold tracking-[-.08em]">Take the<br />scenic route<span className="text-coral">.</span></h1>
              <p className="mt-5 max-w-[30rem] text-base leading-relaxed text-[#f0e7da] sm:text-lg">Find a good café, follow a local tip, and make the next stop yours.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/map" className={button.primary}><Icon name="pin" /> Explore the map <Icon name="arrow" size={17} /></Link>
                <Link href="/travelers/mayaontheroad" className={button.secondary}><Icon name="card" /> View a Wander License</Link>
              </div>
            </div>
            <p className="absolute right-5 bottom-5 hidden rounded bg-ink/85 px-2.5 py-1.5 font-mono text-xs tracking-wider text-paper uppercase md:block">Field notes / Rajasthan, India</p>
          </section>

          <section aria-labelledby="find-next" className="mt-10 sm:mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className={kicker}>01 / Around the corner</p><h2 id="find-next" className="mt-2 font-display text-[clamp(2rem,5vw,3.55rem)] leading-none font-extrabold tracking-[-.065em]">Find your next stop.</h2></div>
              <Link href="/map" className="flex min-h-11 items-center gap-2 text-sm font-bold text-[#ff967e] hover:text-paper">See the map <Icon name="arrow" size={17} /></Link>
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Cafés', id: 'cafes', line: 'Coffee and a place to linger', mark: '☕', color: 'bg-[#f2c493]' },
                { label: 'Food', id: 'food', line: 'Local bites and late lunches', mark: '✦', color: 'bg-[#f58f75]' },
                { label: 'Sights', id: 'sights', line: 'The places worth a detour', mark: '◎', color: 'bg-[#c6b8ed]' },
                { label: 'Outdoors', id: 'outdoors', line: 'Green space and fresh air', mark: '↟', color: 'bg-[#c0d29b]' },
              ].map(item => (
                <li key={item.id}>
                  <Link className="group flex min-h-[106px] items-center gap-3 rounded-xl border border-[#323333] bg-[#171a1a] px-3.5 py-4 transition-colors hover:border-coral sm:px-4" href={`/map?category=${item.id}`}>
                    <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-lg font-mono text-2xl font-bold text-ink ${item.color}`}>{item.mark}</span>
                    <span className="min-w-0 flex-1"><span className="block font-display text-xl font-extrabold tracking-[-.04em]">{item.label}</span><span className="mt-1 block text-sm text-[#b9b9b1]">{item.line}</span></span>
                    <span className="shrink-0 text-[#ffa189]"><Icon name="arrow" size={16} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="latest-notes" className="mt-12 border-t border-[#333330] pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className={kicker}>02 / The trip journal</p><h2 id="latest-notes" className="mt-2 font-display text-[clamp(2rem,5vw,3.55rem)] leading-none font-extrabold tracking-[-.065em]">Field notes.</h2></div>
              <Link href="/trips" className="flex min-h-11 items-center gap-2 text-sm font-bold text-[#ff967e] hover:text-paper">Browse trips <Icon name="arrow" size={17} /></Link>
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">{fieldNotes.map((trip, index) => <li key={trip.slug}><Link href={`/trips/${trip.slug}`} className="block rounded-xl border border-[#363633] p-5 hover:border-coral"><span className={kicker}>0{index + 1} / {trip.city}</span><span className="mt-2 block font-display text-2xl font-extrabold tracking-[-.04em]">{trip.title}</span><span className="mt-2 block text-sm text-[#b9b9b1]">{trip.note}</span></Link></li>)}</ul>
          </section>
        </div>
      </main>
    </PageFrame>
  );
}