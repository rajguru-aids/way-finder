'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TripResultsView } from '@/components/TripResultsView';
import { getCuratedTripById } from '@/lib/sample-trips';
import { getGeneratedTripsRaw, subscribeStorage } from '@/lib/storage';
import { TripPlan } from '@/lib/types';

const EMPTY_SUB = () => () => {};

export default function TripDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === 'string' ? params.id : '';

  const curated = id ? getCuratedTripById(id) ?? null : null;
  const checkedStorage = useSyncExternalStore(
    EMPTY_SUB,
    () => true,
    () => false
  );
  const generatedRaw = useSyncExternalStore(
    subscribeStorage,
    getGeneratedTripsRaw,
    () => '[]'
  );

  const trip = useMemo<TripPlan | null>(() => {
    if (curated) return curated;
    if (!id) return null;
    try {
      const parsed = JSON.parse(generatedRaw);
      if (Array.isArray(parsed)) {
        return parsed.find((item: TripPlan) => item.id === id) ?? null;
      }
      return null;
    } catch {
      return null;
    }
  }, [curated, id, generatedRaw]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2]">
      <Header />
      <main className="flex-1">
        {trip ? (
          <TripResultsView trip={trip} />
        ) : !checkedStorage ? (
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 text-[14px] text-[#565A54]">
            Opening itinerary…
          </div>
        ) : (
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 max-w-lg">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
              Not found
            </p>
            <h1 className="mt-4 font-serif text-[32px] font-normal text-[#252824]">
              This itinerary could not be found.
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#565A54]">
              Generated itineraries are stored in your browser. You can explore curated
              journeys or plan a fresh trip.
            </p>
            <div className="mt-8 flex items-center gap-6">
              <Link
                href="/plan"
                className="bg-[#193D32] px-6 py-3 text-[13px] font-medium text-[#F8F7F2] hover:bg-[#133027] transition-colors rounded-[2px]"
              >
                Plan a journey
              </Link>
              <Link
                href="/trips"
                className="nav-link-underline text-[13px] text-[#252824] hover:text-[#193D32]"
              >
                Your trips
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
