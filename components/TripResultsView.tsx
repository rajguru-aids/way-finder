'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bookmark, Printer } from 'lucide-react';
import { TripPlan } from '@/lib/types';
import { formatCurrency } from '@/lib/images';
import { getBookmarksRaw, subscribeStorage, toggleBookmark } from '@/lib/storage';
import { EditorialImage } from './EditorialImage';
import { RouteMap } from './RouteMap';

interface TripResultsViewProps {
  trip: TripPlan;
}

export function TripResultsView({ trip }: TripResultsViewProps) {
  const bookmarksRaw = useSyncExternalStore(
    subscribeStorage,
    getBookmarksRaw,
    () => '[]'
  );
  const [perPerson, setPerPerson] = useState(false);

  const saved = (() => {
    try {
      const parsed = JSON.parse(bookmarksRaw);
      return Array.isArray(parsed) && parsed.includes(trip.id);
    } catch {
      return false;
    }
  })();

  const handleToggleSave = () => {
    toggleBookmark(trip.id);
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const divisor = perPerson && trip.travelers > 1 ? trip.travelers : 1;
  const displayTotal = trip.estimatedTotalCost / divisor;
  const displayDaily = trip.costPerDay / divisor;

  return (
    <article className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-24 lg:pb-32">
      {/* Back breadcrumb & quiet actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E8E1D4]">
        <Link
          href="/trips"
          className="inline-flex items-center gap-2 text-[13px] text-[#565A54] hover:text-[#193D32] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Your trips</span>
        </Link>

        <div className="flex items-center gap-5 text-[13px]">
          <button
            type="button"
            onClick={handleToggleSave}
            className="inline-flex items-center gap-1.5 text-[#252824] hover:text-[#193D32] transition-colors cursor-pointer"
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.5}
              fill={saved ? '#193D32' : 'none'}
            />
            <span>{saved ? 'Saved' : 'Save trip'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 text-[#252824] hover:text-[#193D32] transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Title Header */}
      <header className="pt-10 lg:pt-14 max-w-4xl">
        <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
          {trip.region || 'Curated journey'}
        </p>
        <h1 className="mt-4 font-serif text-[clamp(2.75rem,6vw,4.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#252824]">
          {trip.destination}
        </h1>
        <p className="mt-5 font-serif italic text-[20px] sm:text-[23px] font-normal leading-[1.4] text-[#193D32]">
          {trip.tagline}
        </p>
      </header>

      {/* Lead Photograph */}
      <figure className="mt-10 lg:mt-12">
        <EditorialImage
          src={trip.heroImage}
          alt={`${trip.destination} editorial landscape`}
          aspectClass="aspect-[16/9]"
          sizes="(max-width: 1280px) 100vw, 1200px"
          priority
        />
        <figcaption className="mt-3 text-[12px] text-[#565A54]">
          {trip.heroCaption}
        </figcaption>
      </figure>

      {/* Travel Summary Ledger */}
      <section
        aria-label="Travel summary"
        className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-6 gap-x-8 border-y border-[#E8E1D4] py-7"
      >
        <div>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Duration
          </p>
          <p className="mt-1.5 font-serif text-[20px] text-[#252824] tabular-nums">
            {trip.daysCount} {trip.daysCount === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Travelers
          </p>
          <p className="mt-1.5 font-serif text-[20px] text-[#252824] tabular-nums">
            {trip.travelers === 1 ? 'Solo' : `${trip.travelers} people`}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Pace
          </p>
          <p className="mt-1.5 font-serif text-[20px] text-[#252824]">{trip.pace}</p>
        </div>

        <div>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Est. total
          </p>
          <p className="mt-1.5 font-serif text-[20px] text-[#252824] tabular-nums">
            {formatCurrency(trip.estimatedTotalCost, trip.currency)}
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Best window
          </p>
          <p className="mt-1.5 text-[14px] leading-[1.45] text-[#252824]">
            {trip.bestSeason}
          </p>
        </div>
      </section>

      {/* Editorial overview prose */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <p className="text-[16px] sm:text-[17px] leading-[1.75] text-[#252824]">
            {trip.summary}
          </p>
        </div>
        <nav
          aria-label="Itinerary sections"
          className="no-print lg:col-span-4 lg:col-start-9 flex flex-wrap lg:flex-col gap-x-6 gap-y-2.5 text-[13px] lg:border-l lg:border-[#E8E1D4] lg:pl-8"
        >
          <p className="hidden lg:block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54] mb-1">
            Contents
          </p>
          <a href="#itinerary" className="text-[#252824] hover:text-[#193D32] transition-colors">
            Day-by-day itinerary
          </a>
          <a href="#route-map" className="text-[#252824] hover:text-[#193D32] transition-colors">
            Route map
          </a>
          <a href="#expenses" className="text-[#252824] hover:text-[#193D32] transition-colors">
            Expense breakdown
          </a>
          <a href="#field-notes" className="text-[#252824] hover:text-[#193D32] transition-colors">
            Field notes
          </a>
        </nav>
      </div>

      {/* Vertical Day-by-Day Itinerary */}
      <section id="itinerary" className="mt-20 lg:mt-24 scroll-mt-24">
        <div className="pb-6 border-b border-[#E8E1D4]">
          <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
            Schedule
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-normal text-[#252824]">
            Day-by-day itinerary
          </h2>
        </div>

        <div className="divide-y divide-[#E8E1D4]">
          {trip.days.map((day) => (
            <section
              key={day.dayNumber}
              className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
            >
              {/* Day heading column */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 self-start">
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#193D32] tabular-nums">
                  Day {String(day.dayNumber).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-serif text-[26px] sm:text-[28px] font-normal leading-[1.2] text-[#252824]">
                  {day.title}
                </h3>
                <p className="mt-3 max-w-xs text-[14px] leading-[1.6] text-[#565A54]">
                  {day.summary}
                </p>
              </div>

              {/* Vertical stops timeline */}
              <div className="lg:col-span-8 divide-y divide-[#E8E1D4]/75">
                {day.stops.map((stop) => (
                  <div
                    key={stop.id}
                    className="py-7 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-3 sm:gap-6"
                  >
                    <div className="text-[13px] text-[#565A54] tabular-nums">
                      <p className="font-medium text-[#252824]">{stop.time}</p>
                      <p className="mt-0.5 text-[12px]">{stop.timeOfDay}</p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-serif text-[20px] font-normal leading-[1.25] text-[#252824]">
                          {stop.title}
                        </h4>
                        {stop.estimatedCost > 0 && (
                          <span className="text-[13px] text-[#565A54] tabular-nums shrink-0">
                            ~{formatCurrency(stop.estimatedCost, trip.currency)}
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-[12px] tracking-[0.03em] text-[#565A54]">
                        {stop.neighborhood} · {stop.category} · {stop.duration}
                      </p>

                      <p className="mt-3 text-[15px] leading-[1.65] text-[#252824]/90 max-w-2xl">
                        {stop.description}
                      </p>

                      {stop.tip && (
                        <p className="mt-3 text-[13px] italic leading-[1.6] text-[#565A54]">
                          Note: {stop.tip}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* Interactive Map Section */}
      <section id="route-map" className="mt-8 scroll-mt-24">
        <RouteMap destination={trip.destination} days={trip.days} />
      </section>

      {/* Expense Breakdown */}
      <section id="expenses" className="mt-20 lg:mt-24 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-[#E8E1D4]">
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
              Estimated budget
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-normal text-[#252824]">
              Expense breakdown
            </h2>
          </div>

          {trip.travelers > 1 && (
            <div className="inline-flex border border-[#D8D0C1] bg-[#FFFFFF] text-[12px]">
              <button
                type="button"
                onClick={() => setPerPerson(false)}
                className={`px-4 py-2 transition-colors cursor-pointer ${
                  !perPerson
                    ? 'bg-[#193D32] text-[#F8F7F2] font-medium'
                    : 'text-[#252824] hover:bg-[#F1EDE4]'
                }`}
              >
                Total ({trip.travelers})
              </button>
              <button
                type="button"
                onClick={() => setPerPerson(true)}
                className={`px-4 py-2 transition-colors cursor-pointer ${
                  perPerson
                    ? 'bg-[#193D32] text-[#F8F7F2] font-medium'
                    : 'text-[#252824] hover:bg-[#F1EDE4]'
                }`}
              >
                Per person
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <p className="text-[12px] text-[#565A54]">
              {perPerson ? 'Estimated per traveler' : `Estimated for ${trip.travelers} ${trip.travelers === 1 ? 'traveler' : 'travelers'}`}
            </p>
            <p className="mt-2 font-serif text-[40px] sm:text-[44px] font-normal leading-none text-[#252824] tabular-nums">
              {formatCurrency(displayTotal, trip.currency)}
            </p>
            <p className="mt-3 text-[14px] text-[#565A54] tabular-nums">
              About {formatCurrency(displayDaily, trip.currency)} per day · {trip.budgetTier} tier
            </p>
            <p className="mt-5 text-[13px] leading-[1.6] text-[#565A54]">
              Excludes international flights to reach {trip.destination}. Local figures
              are approximate guides for planning.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E8E1D4]">
            {trip.expenses.map((item, idx) => (
              <div key={item.category} className="py-5 first:pt-0">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[15px] font-medium text-[#252824]">
                    {item.category}
                  </h3>
                  <div className="text-right tabular-nums shrink-0">
                    <span className="text-[15px] text-[#252824]">
                      {formatCurrency(item.amount / divisor, trip.currency)}
                    </span>
                    <span className="ml-2.5 text-[12px] text-[#565A54]">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 h-[3px] w-full bg-[#E8E1D4]">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${Math.max(4, Math.min(100, item.percentage))}%`,
                      backgroundColor: idx === 0 ? '#193D32' : idx === 1 ? '#365D4E' : '#A8B5A0',
                    }}
                  />
                </div>
                <p className="mt-2 text-[13px] text-[#565A54]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contextual Recommendations / Field Notes */}
      <section id="field-notes" className="mt-20 lg:mt-24 pt-12 border-t border-[#E8E1D4] scroll-mt-24">
        <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
          Context
        </p>
        <h2 className="mt-2 font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-normal text-[#252824]">
          Practical field notes
        </h2>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {trip.recommendations.map((group) => (
            <div key={group.title}>
              <h3 className="font-serif text-[22px] font-normal text-[#252824] pb-3 border-b border-[#E8E1D4]">
                {group.title}
              </h3>
              <div className="divide-y divide-[#E8E1D4]/75">
                {group.items.map((item) => (
                  <div key={item.heading} className="py-5">
                    <h4 className="text-[14px] font-medium text-[#252824]">
                      {item.heading}
                    </h4>
                    <p className="mt-1.5 text-[14px] leading-[1.65] text-[#565A54]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Closing action */}
      <div className="no-print mt-20 pt-10 border-t border-[#E8E1D4] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="font-serif text-[22px] font-normal text-[#252824]">
            Want a different rhythm for {trip.destination}?
          </p>
          <p className="mt-1 text-[14px] text-[#565A54]">
            Adjust the length, comfort tier, or emphasis to draft a new version.
          </p>
        </div>

        <Link
          href={`/plan?destination=${encodeURIComponent(trip.destination)}&days=${trip.daysCount}&travelers=${trip.travelers}&pace=${trip.pace}`}
          className="bg-[#193D32] px-6 py-3.5 text-[13px] font-medium text-[#F8F7F2] hover:bg-[#133027] transition-colors rounded-[2px] whitespace-nowrap shrink-0 w-fit"
        >
          Plan a variation
        </Link>
      </div>
    </article>
  );
}
