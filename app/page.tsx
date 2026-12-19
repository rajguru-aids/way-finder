import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HomeSearchBar } from '@/components/HomeSearchBar';
import { EditorialImage } from '@/components/EditorialImage';
import { CURATED_TRIPS } from '@/lib/sample-trips';
import { formatCurrency } from '@/lib/images';

export default function HomePage() {
  const himalayas = CURATED_TRIPS.find((t) => t.id === 'himalayan-valley-pause')!;
  const kyoto = CURATED_TRIPS.find((t) => t.id === 'kyoto-autumn-lanes')!;
  const kerala = CURATED_TRIPS.find((t) => t.id === 'kerala-backwaters-kochi')!;
  const goa = CURATED_TRIPS.find((t) => t.id === 'south-goa-quiet-coast')!;
  const jaipur = CURATED_TRIPS.find((t) => t.id === 'jaipur-sandstone-light')!;
  const lisbon = CURATED_TRIPS.find((t) => t.id === 'lisbon-limestone-light')!;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2]">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 lg:pt-24 pb-16 lg:pb-24">
          <div className="max-w-3xl">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
              Editorial travel planner
            </p>
            <h1 className="mt-5 font-serif text-[clamp(2.75rem,6vw,4.75rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#252824]">
              Somewhere <span className="italic text-[#193D32]">worth</span> going.
            </h1>
            <p className="mt-6 max-w-xl text-[16px] sm:text-[17px] leading-[1.65] text-[#565A54]">
              Consider the light, the pace of a city on foot, and what a trip genuinely
              costs—shaped into calm, day-by-day itineraries.
            </p>
          </div>

          <div className="mt-10 lg:mt-12">
            <HomeSearchBar />
          </div>

          {/* Lead photograph: Himalayas */}
          <figure className="mt-12 lg:mt-16 group">
            <Link href={`/trips/${himalayas.id}`} className="block">
              <EditorialImage
                src={himalayas.heroImage}
                alt="Mist lifting over Himalayan pine valleys and monastery terrace at sunrise"
                aspectClass="aspect-[16/9]"
                sizes="(max-width: 1280px) 100vw, 1200px"
                priority
                hoverScale
              />
            </Link>
            <figcaption className="mt-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-[#E8E1D4] pb-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px] text-[#565A54]">
                <span className="font-serif text-[16px] text-[#252824]">
                  {himalayas.destination}
                </span>
                <span aria-hidden="true">·</span>
                <span>{himalayas.region}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{himalayas.daysCount} days</span>
                <span aria-hidden="true">·</span>
                <span>{himalayas.bestSeason}</span>
              </div>
              <Link
                href={`/trips/${himalayas.id}`}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#193D32] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>Read itinerary</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </figcaption>
          </figure>
        </section>

        {/* Curated Destinations — Asymmetric Editorial Spreads */}
        <section
          id="destinations"
          className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-6 pb-20 lg:pb-28 scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E8E1D4]">
            <div>
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
                Field notes
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-normal leading-[1.15] text-[#252824]">
                Selected itineraries
              </h2>
            </div>
            <Link
              href="/trips"
              className="nav-link-underline text-[13px] text-[#252824] hover:text-[#193D32] w-fit whitespace-nowrap shrink-0"
            >
              Browse all trips
            </Link>
          </div>

          {/* Spread 1: Vertical Kyoto portrait + Offset Kerala landscape */}
          <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <article className="lg:col-span-6 group">
              <Link href={`/trips/${kyoto.id}`} className="block">
                <EditorialImage
                  src={kyoto.heroImage}
                  alt="Quiet wooden machiya lane in Kyoto Higashiyama at dawn"
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  hoverScale
                />
                <div className="mt-5">
                  <p className="text-[12px] tracking-[0.04em] text-[#565A54] tabular-nums">
                    {kyoto.region} · {kyoto.daysCount} days · {kyoto.pace}
                  </p>
                  <h3 className="mt-2 font-serif text-[28px] sm:text-[32px] font-normal leading-[1.18] text-[#252824] group-hover:text-[#193D32] transition-colors">
                    {kyoto.destination}
                  </h3>
                  <p className="mt-2.5 max-w-md text-[15px] leading-[1.6] text-[#565A54]">
                    {kyoto.tagline}
                  </p>
                  <p className="mt-3 text-[13px] text-[#252824] tabular-nums">
                    Est. {formatCurrency(kyoto.estimatedTotalCost, kyoto.currency)} for{' '}
                    {kyoto.travelers}
                  </p>
                </div>
              </Link>
            </article>

            <article className="lg:col-span-5 lg:col-start-8 lg:mt-28 group">
              <Link href={`/trips/${kerala.id}`} className="block">
                <EditorialImage
                  src={kerala.heroImage}
                  alt="Wooden kettuvallam boat gliding through palm-lined Kerala backwaters"
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  hoverScale
                />
                <div className="mt-5">
                  <p className="text-[12px] tracking-[0.04em] text-[#565A54] tabular-nums">
                    {kerala.region} · {kerala.daysCount} days · {kerala.pace}
                  </p>
                  <h3 className="mt-2 font-serif text-[26px] sm:text-[28px] font-normal leading-[1.2] text-[#252824] group-hover:text-[#193D32] transition-colors">
                    {kerala.destination}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#565A54]">
                    {kerala.tagline}
                  </p>
                  <p className="mt-3 text-[13px] text-[#252824] tabular-nums">
                    Est. {formatCurrency(kerala.estimatedTotalCost, kerala.currency)} for{' '}
                    {kerala.travelers}
                  </p>
                </div>
              </Link>
            </article>
          </div>

          {/* Spread 2: Offset Goa landscape + Vertical Jaipur portrait */}
          <div className="mt-20 lg:mt-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <article className="lg:col-span-5 lg:mt-20 order-2 lg:order-1 group">
              <Link href={`/trips/${goa.id}`} className="block">
                <EditorialImage
                  src={goa.heroImage}
                  alt="Quiet coconut palm cove in South Goa at golden hour"
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  hoverScale
                />
                <div className="mt-5">
                  <p className="text-[12px] tracking-[0.04em] text-[#565A54] tabular-nums">
                    {goa.region} · {goa.daysCount} days · {goa.pace}
                  </p>
                  <h3 className="mt-2 font-serif text-[26px] sm:text-[28px] font-normal leading-[1.2] text-[#252824] group-hover:text-[#193D32] transition-colors">
                    {goa.destination}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#565A54]">
                    {goa.tagline}
                  </p>
                  <p className="mt-3 text-[13px] text-[#252824] tabular-nums">
                    Est. {formatCurrency(goa.estimatedTotalCost, goa.currency)} for{' '}
                    {goa.travelers}
                  </p>
                </div>
              </Link>
            </article>

            <article className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2 group">
              <Link href={`/trips/${jaipur.id}`} className="block">
                <EditorialImage
                  src={jaipur.heroImage}
                  alt="Ochre sandstone arches casting geometric afternoon shadows in Jaipur"
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  hoverScale
                />
                <div className="mt-5">
                  <p className="text-[12px] tracking-[0.04em] text-[#565A54] tabular-nums">
                    {jaipur.region} · {jaipur.daysCount} days · {jaipur.pace}
                  </p>
                  <h3 className="mt-2 font-serif text-[28px] sm:text-[32px] font-normal leading-[1.18] text-[#252824] group-hover:text-[#193D32] transition-colors">
                    {jaipur.destination}
                  </h3>
                  <p className="mt-2.5 max-w-md text-[15px] leading-[1.6] text-[#565A54]">
                    {jaipur.tagline}
                  </p>
                  <p className="mt-3 text-[13px] text-[#252824] tabular-nums">
                    Est. {formatCurrency(jaipur.estimatedTotalCost, jaipur.currency)} for{' '}
                    {jaipur.travelers}
                  </p>
                </div>
              </Link>
            </article>
          </div>
        </section>

        {/* Quiet Editorial Feature Band: Lisbon + Planning Approach */}
        <section className="border-y border-[#E8E1D4] bg-[#F1EDE4]">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-7 group">
                <Link href={`/trips/${lisbon.id}`} className="block">
                  <EditorialImage
                    src={lisbon.heroImage}
                    alt="Sunlit limestone terrace overlooking terracotta rooftops and the Tagus river in Lisbon"
                    aspectClass="aspect-[16/9]"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    hoverScale
                  />
                  <p className="mt-3 text-[12px] text-[#565A54]">
                    {lisbon.heroCaption} —{' '}
                    <span className="text-[#193D32] underline underline-offset-4">
                      View {lisbon.destination} ({lisbon.daysCount} days)
                    </span>
                  </p>
                </Link>
              </div>

              <div className="lg:col-span-5">
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
                  How we plan
                </p>
                <h2 className="mt-4 font-serif text-[clamp(1.85rem,3vw,2.4rem)] font-normal leading-[1.18] text-[#252824]">
                  Less checklist. More sense of place.
                </h2>

                <div className="mt-8 divide-y divide-[#D7CEBE]">
                  <div className="py-5">
                    <h3 className="font-serif text-[18px] font-normal text-[#252824]">
                      Sequenced for real days
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.6] text-[#565A54]">
                      Neighborhoods grouped geographically so afternoons stay on foot
                      instead of crossing town in traffic.
                    </p>
                  </div>
                  <div className="py-5">
                    <h3 className="font-serif text-[18px] font-normal text-[#252824]">
                      Honest expense ledgers
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.6] text-[#565A54]">
                      Clear allocations across stays, meals, local transit, and entries
                      in your preferred currency.
                    </p>
                  </div>
                  <div className="py-5">
                    <h3 className="font-serif text-[18px] font-normal text-[#252824]">
                      Quiet practical notes
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.6] text-[#565A54]">
                      Seasonal light, local etiquette, and which districts fit your
                      preferred evening rhythm.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
              Begin a new itinerary
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.25rem)] font-normal leading-[1.1] text-[#252824]">
              Where would you like to wake up next?
            </h2>
            <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.65] text-[#565A54]">
              Share a city, coast, or valley along with how long you have. Wayfinder
              puts together a paced itinerary, route map, and budget breakdown in under
              a minute.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/plan"
                className="bg-[#193D32] px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[#F8F7F2] hover:bg-[#133027] transition-colors rounded-[2px] whitespace-nowrap"
              >
                Open the planner
              </Link>
              <Link
                href="/trips"
                className="nav-link-underline text-[13px] text-[#252824] hover:text-[#193D32] whitespace-nowrap"
              >
                View your trips
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
