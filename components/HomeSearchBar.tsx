'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { TravelPace } from '@/lib/types';

export function HomeSearchBar() {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState('5');
  const [travelers, setTravelers] = useState('2');
  const [pace, setPace] = useState<TravelPace>('Balanced');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) {
      params.set('destination', destination.trim());
    }
    params.set('days', days);
    params.set('travelers', travelers);
    params.set('pace', pace);
    router.push(`/plan?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full bg-[#FFFFFF] border border-[#E8E1D4] rounded-[2px]"
      aria-label="Start planning a trip"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,0.85fr)_minmax(0,0.9fr)_minmax(0,1fr)_auto]">
        {/* Destination */}
        <label className="flex flex-col justify-center px-5 py-4 border-b lg:border-b-0 lg:border-r border-[#E8E1D4] focus-within:bg-[#F8F7F2]/60 transition-colors cursor-text">
          <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Where to
          </span>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Kyoto, Kerala, Oaxaca..."
            className="mt-1.5 w-full bg-transparent text-[15px] text-[#252824] placeholder:text-[#565A54]/60 focus:outline-none"
          />
        </label>

        {/* Days */}
        <label className="flex flex-col justify-center px-5 py-4 border-b sm:border-b lg:border-b-0 sm:border-l lg:border-l-0 lg:border-r border-[#E8E1D4] focus-within:bg-[#F8F7F2]/60 transition-colors">
          <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Length
          </span>
          <select
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="mt-1.5 w-full bg-transparent text-[15px] text-[#252824] focus:outline-none cursor-pointer tabular-nums"
          >
            {[2, 3, 4, 5, 6, 7, 8, 10].map((d) => (
              <option key={d} value={String(d)}>
                {d} days
              </option>
            ))}
          </select>
        </label>

        {/* Travelers */}
        <label className="flex flex-col justify-center px-5 py-4 border-b sm:border-b-0 lg:border-r border-[#E8E1D4] focus-within:bg-[#F8F7F2]/60 transition-colors">
          <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Travelers
          </span>
          <select
            value={travelers}
            onChange={(e) => setTravelers(e.target.value)}
            className="mt-1.5 w-full bg-transparent text-[15px] text-[#252824] focus:outline-none cursor-pointer tabular-nums"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={String(n)}>
                {n === 1 ? 'Solo' : `${n} travelers`}
              </option>
            ))}
          </select>
        </label>

        {/* Pace */}
        <label className="flex flex-col justify-center px-5 py-4 border-b sm:border-b-0 sm:border-l lg:border-l-0 lg:border-r border-[#E8E1D4] focus-within:bg-[#F8F7F2]/60 transition-colors">
          <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#565A54]">
            Pace
          </span>
          <select
            value={pace}
            onChange={(e) => setPace(e.target.value as TravelPace)}
            className="mt-1.5 w-full bg-transparent text-[15px] text-[#252824] focus:outline-none cursor-pointer"
          >
            <option value="Slow">Slow & lingering</option>
            <option value="Balanced">Balanced</option>
            <option value="Active">Full days</option>
          </select>
        </label>

        {/* Submit */}
        <div className="p-3 sm:col-span-2 lg:col-span-1 flex items-stretch">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 bg-[#193D32] px-6 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[#F8F7F2] hover:bg-[#133027] transition-colors whitespace-nowrap shrink-0 rounded-[2px] cursor-pointer"
          >
            <span>Plan this journey</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </form>
  );
}
