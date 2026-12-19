'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import { CURATED_TRIPS } from '@/lib/sample-trips';
import {
  deleteGeneratedTrip,
  getBookmarksRaw,
  getGeneratedTripsRaw,
  subscribeStorage,
} from '@/lib/storage';
import { formatCurrency } from '@/lib/images';
import { TripPlan } from '@/lib/types';
import { EditorialImage } from './EditorialImage';

type ArchiveFilter = 'all' | 'saved' | 'curated';

const EMPTY_SUB = () => () => {};

export function TripsArchive() {
  const hydrated = useSyncExternalStore(
    EMPTY_SUB,
    () => true,
    () => false
  );
  const generatedRaw = useSyncExternalStore(
    subscribeStorage,
    getGeneratedTripsRaw,
    () => '[]'
  );
  const bookmarksRaw = useSyncExternalStore(
    subscribeStorage,
    getBookmarksRaw,
    () => '[]'
  );
  const [filter, setFilter] = useState<ArchiveFilter>('all');

  const generated = useMemo<TripPlan[]>(() => {
    try {
      const parsed = JSON.parse(generatedRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [generatedRaw]);

  const bookmarks = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(bookmarksRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [bookmarksRaw]);

  const handleDelete = (id: string) => {
    deleteGeneratedTrip(id);
  };

  const allTrips = [...generated, ...CURATED_TRIPS];
  const filteredTrips = allTrips.filter((trip) => {
    if (filter === 'saved') {
      return trip.source === 'generated' || bookmarks.includes(trip.id);
    }
    if (filter === 'curated') {
      return trip.source === 'curated';
    }
    return true;
  });

  return (
    <div>
      {/* Segmented filter tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-[#E8E1D4] pb-6">
        <div className="flex items-center gap-6 text-[13px]">
          {(
            [
              { id: 'all', label: 'All journeys' },
              { id: 'saved', label: 'Saved & planned' },
              { id: 'curated', label: 'Editorial archive' },
            ] as { id: ArchiveFilter; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative pb-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-[#193D32] font-medium'
                    : 'text-[#565A54] hover:text-[#252824]'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[25px] h-[1px] bg-[#193D32]" />
                )}
              </button>
            );
          })}
        </div>

        <Link
          href="/plan"
          className="text-[13px] font-medium text-[#193D32] hover:opacity-75 transition-opacity w-fit whitespace-nowrap"
        >
          + Plan a new journey
        </Link>
      </div>

      {!hydrated ? (
        <div className="py-16 text-[14px] text-[#565A54]">Loading trips…</div>
      ) : filteredTrips.length === 0 ? (
        <div className="py-20 max-w-md">
          <h2 className="font-serif text-[26px] font-normal text-[#252824]">
            No saved journeys yet.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#565A54]">
            Plan a custom trip or bookmark any editorial itinerary to keep it close at
            hand here.
          </p>
          <Link
            href="/plan"
            className="mt-7 inline-block bg-[#193D32] px-6 py-3 text-[13px] font-medium text-[#F8F7F2] hover:bg-[#133027] transition-colors rounded-[2px]"
          >
            Open the planner
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[#E8E1D4]">
          {filteredTrips.map((trip) => (
            <article
              key={trip.id}
              className="py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center group"
            >
              <Link
                href={`/trips/${trip.id}`}
                className="md:col-span-4 lg:col-span-3 block"
              >
                <EditorialImage
                  src={trip.heroImage}
                  alt={trip.destination}
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 768px) 100vw, 280px"
                  hoverScale
                />
              </Link>

              <div className="md:col-span-6 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#565A54] tabular-nums">
                  <span>{trip.source === 'generated' ? 'Planned' : 'Curated'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{trip.region || 'Custom itinerary'}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {trip.daysCount} {trip.daysCount === 1 ? 'day' : 'days'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{trip.pace}</span>
                </div>

                <Link href={`/trips/${trip.id}`} className="block mt-2">
                  <h2 className="font-serif text-[26px] sm:text-[30px] font-normal leading-[1.18] text-[#252824] group-hover:text-[#193D32] transition-colors">
                    {trip.destination}
                  </h2>
                </Link>

                <p className="mt-2 max-w-xl text-[14px] sm:text-[15px] leading-[1.6] text-[#565A54]">
                  {trip.tagline}
                </p>

                <p className="mt-3 text-[13px] text-[#252824] tabular-nums">
                  Est. {formatCurrency(trip.estimatedTotalCost, trip.currency)} for{' '}
                  {trip.travelers} {trip.travelers === 1 ? 'traveler' : 'travelers'}
                </p>
              </div>

              <div className="md:col-span-2 flex md:flex-col items-center md:items-end justify-between gap-4">
                <Link
                  href={`/trips/${trip.id}`}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#193D32] hover:opacity-75 transition-opacity whitespace-nowrap"
                >
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>

                {trip.source === 'generated' && (
                  <button
                    type="button"
                    onClick={() => handleDelete(trip.id)}
                    aria-label={`Remove ${trip.destination}`}
                    className="inline-flex items-center gap-1.5 text-[12px] text-[#565A54] hover:text-[#7A2E23] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
