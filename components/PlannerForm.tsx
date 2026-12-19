'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BudgetTier, CurrencyCode, TravelPace, TripPlan } from '@/lib/types';
import { saveGeneratedTrip } from '@/lib/storage';

const INTEREST_OPTIONS = [
  'Architecture',
  'Local cuisine',
  'Slow walking',
  'Nature & hills',
  'Coast & water',
  'Art & craft',
  'Markets & tea',
  'Quiet evenings',
];

const MONTHS = [
  'Flexible',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const LOADING_PHASES = [
  'Mapping neighborhoods and walking rhythm',
  'Sequencing mornings, midday shade, and evenings',
  'Estimating stays, dining, and local transit costs',
  'Compiling field notes and route coordinates',
];

const QUICK_SUGGESTIONS = [
  'Udaipur, India',
  'Oaxaca, Mexico',
  'Naoshima & Kurashiki, Japan',
  'Amalfi & Ravello, Italy',
  'Sikkim, India',
];

export function PlannerForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [daysCount, setDaysCount] = useState(() => {
    const raw = Number(searchParams.get('days'));
    return raw >= 1 && raw <= 10 ? raw : 4;
  });
  const [travelers, setTravelers] = useState(() => {
    const raw = Number(searchParams.get('travelers'));
    return raw >= 1 && raw <= 12 ? raw : 2;
  });
  const [pace, setPace] = useState<TravelPace>(() => {
    const raw = searchParams.get('pace');
    return raw === 'Slow' || raw === 'Active' ? raw : 'Balanced';
  });
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('Mid-range');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [startMonth, setStartMonth] = useState('Flexible');
  const [interests, setInterests] = useState<string[]>(['Architecture', 'Local cuisine']);
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    if (!isSubmitting) return;
    const timer = window.setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % LOADING_PHASES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isSubmitting]);

  const toggleInterest = (label: string) => {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = destination.trim();
    if (!cleaned) {
      setError('Enter a destination city, region, or coast to begin.');
      return;
    }

    setError(null);
    setPhaseIndex(0);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: cleaned,
          daysCount,
          travelers,
          pace,
          budgetTier,
          currency,
          startMonth: startMonth === 'Flexible' ? '' : startMonth,
          interests,
          notes: notes.trim(),
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.trip) {
        setError(payload.error || 'Unable to generate this itinerary right now.');
        setIsSubmitting(false);
        return;
      }

      const trip = payload.trip as TripPlan;
      saveGeneratedTrip(trip);
      router.push(`/trips/${trip.id}`);
    } catch {
      setError('Connection interrupted. Please check your network and try again.');
      setIsSubmitting(false);
    }
  };

  if (isSubmitting) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto max-w-xl py-24 sm:py-32"
      >
        <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
          Preparing itinerary
        </p>
        <h2 className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-normal leading-[1.15] text-[#252824]">
          {destination}
        </h2>
        <p className="mt-2 text-[14px] text-[#565A54] tabular-nums">
          {daysCount} {daysCount === 1 ? 'day' : 'days'} · {travelers}{' '}
          {travelers === 1 ? 'traveler' : 'travelers'} · {pace} pace · {budgetTier}
        </p>

        <div className="mt-10 h-[1px] w-full bg-[#E8E1D4] overflow-hidden relative">
          <motion.div
            initial={{ x: '-40%' }}
            animate={{ x: '110%' }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            className="h-full w-1/2 bg-[#193D32]"
          />
        </div>

        <div className="mt-6 h-7 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={phaseIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="text-[14px] text-[#252824]"
            >
              {LOADING_PHASES[phaseIndex]}…
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-start">
        {/* Main form column */}
        <div className="lg:col-span-8 space-y-12">
          {/* Destination */}
          <div>
            <label
              htmlFor="planner-destination"
              className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]"
            >
              Destination
            </label>
            <input
              id="planner-destination"
              type="text"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                if (error) setError(null);
              }}
              placeholder="City, region, or coastal route"
              className="mt-3 w-full border-0 border-b border-[#CFC7B7] bg-transparent pb-3 font-serif text-[26px] sm:text-[32px] font-normal text-[#252824] placeholder:text-[#565A54]/45 focus:border-[#193D32] focus:outline-none transition-colors"
            />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[#565A54]">
              <span>Consider:</span>
              {QUICK_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDestination(item)}
                  className="hover:text-[#193D32] underline underline-offset-4 decoration-[#D6CEBE] hover:decoration-[#193D32] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Length, Travelers, Month */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <div>
              <span className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
                Length
              </span>
              <div className="mt-3 flex items-center justify-between border-b border-[#CFC7B7] pb-2.5">
                <button
                  type="button"
                  aria-label="Decrease days"
                  onClick={() => setDaysCount((d) => Math.max(1, d - 1))}
                  className="h-9 w-9 flex items-center justify-center text-[#252824] hover:text-[#193D32] transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <span className="text-[16px] text-[#252824] tabular-nums">
                  {daysCount} {daysCount === 1 ? 'day' : 'days'}
                </span>
                <button
                  type="button"
                  aria-label="Increase days"
                  onClick={() => setDaysCount((d) => Math.min(10, d + 1))}
                  className="h-9 w-9 flex items-center justify-center text-[#252824] hover:text-[#193D32] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
                Travelers
              </span>
              <div className="mt-3 flex items-center justify-between border-b border-[#CFC7B7] pb-2.5">
                <button
                  type="button"
                  aria-label="Decrease travelers"
                  onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                  className="h-9 w-9 flex items-center justify-center text-[#252824] hover:text-[#193D32] transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <span className="text-[16px] text-[#252824] tabular-nums">
                  {travelers === 1 ? 'Solo' : `${travelers} people`}
                </span>
                <button
                  type="button"
                  aria-label="Increase travelers"
                  onClick={() => setTravelers((t) => Math.min(12, t + 1))}
                  className="h-9 w-9 flex items-center justify-center text-[#252824] hover:text-[#193D32] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="planner-month"
                className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]"
              >
                Time of year
              </label>
              <select
                id="planner-month"
                value={startMonth}
                onChange={(e) => setStartMonth(e.target.value)}
                className="mt-3 w-full border-0 border-b border-[#CFC7B7] bg-transparent pb-3.5 text-[15px] text-[#252824] focus:border-[#193D32] focus:outline-none cursor-pointer"
              >
                {MONTHS.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pace & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
            <div>
              <span className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
                Daily pace
              </span>
              <div className="mt-3 grid grid-cols-3 border border-[#D8D0C1] bg-[#FFFFFF]">
                {(['Slow', 'Balanced', 'Active'] as TravelPace[]).map((option) => {
                  const active = pace === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setPace(option)}
                      className={`py-3 text-[13px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#193D32] text-[#F8F7F2] font-medium'
                          : 'text-[#252824] hover:bg-[#F1EDE4]'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
                Comfort level
              </span>
              <div className="mt-3 grid grid-cols-3 border border-[#D8D0C1] bg-[#FFFFFF]">
                {(['Thoughtful', 'Mid-range', 'Elevated'] as BudgetTier[]).map((option) => {
                  const active = budgetTier === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setBudgetTier(option)}
                      className={`py-3 text-[13px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#193D32] text-[#F8F7F2] font-medium'
                          : 'text-[#252824] hover:bg-[#F1EDE4]'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interests */}
          <div>
            <span className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
              Emphasis
            </span>
            <p className="mt-1.5 text-[13px] text-[#565A54]">
              Select the threads you care about most.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {INTEREST_OPTIONS.map((item) => {
                const selected = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`px-4 py-2 text-[13px] border transition-colors cursor-pointer rounded-[2px] ${
                      selected
                        ? 'border-[#193D32] bg-[#193D32] text-[#F8F7F2]'
                        : 'border-[#D8D0C1] bg-transparent text-[#252824] hover:border-[#193D32]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes & Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-10">
            <div className="sm:col-span-8">
              <label
                htmlFor="planner-notes"
                className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]"
              >
                Notes & preferences (optional)
              </label>
              <textarea
                id="planner-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Vegetarian meals, avoiding steep stairs, staying near a river, bookshops…"
                className="mt-3 w-full resize-none border-0 border-b border-[#CFC7B7] bg-transparent pb-3 text-[15px] leading-relaxed text-[#252824] placeholder:text-[#565A54]/55 focus:border-[#193D32] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="planner-currency"
                className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]"
              >
                Budget currency
              </label>
              <select
                id="planner-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="mt-3 w-full border-0 border-b border-[#CFC7B7] bg-transparent pb-3 text-[15px] text-[#252824] focus:border-[#193D32] focus:outline-none cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-[#8B3A2E]/30 bg-[#8B3A2E]/5 px-4 py-3 text-[14px] text-[#7A2E23]"
            >
              {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2.5 bg-[#193D32] px-8 py-4 text-[14px] font-medium tracking-[0.02em] text-[#F8F7F2] hover:bg-[#133027] transition-colors rounded-[2px] cursor-pointer"
            >
              <span>Plan this journey</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Quiet summary margin column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 border-t lg:border-t-0 lg:border-l border-[#E8E1D4] pt-8 lg:pt-0 lg:pl-12">
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
            Your brief
          </p>
          <p className="mt-4 font-serif text-[26px] font-normal leading-[1.2] text-[#252824]">
            {destination.trim() || 'Destination open'}
          </p>

          <dl className="mt-6 divide-y divide-[#E8E1D4] text-[14px]">
            <div className="flex justify-between py-3">
              <dt className="text-[#565A54]">Duration</dt>
              <dd className="text-[#252824] tabular-nums">
                {daysCount} {daysCount === 1 ? 'day' : 'days'}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#565A54]">Travelers</dt>
              <dd className="text-[#252824] tabular-nums">
                {travelers === 1 ? 'Solo' : travelers}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#565A54]">Pace</dt>
              <dd className="text-[#252824]">{pace}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#565A54]">Comfort</dt>
              <dd className="text-[#252824]">{budgetTier}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#565A54]">Currency</dt>
              <dd className="text-[#252824] tabular-nums">{currency}</dd>
            </div>
          </dl>

          <p className="mt-8 text-[13px] leading-[1.65] text-[#565A54]">
            Every generated itinerary includes a vertical day-by-day schedule, an
            interactive route map, a realistic expense breakdown, and local context
            saved automatically under Your trips.
          </p>
        </aside>
      </div>
    </form>
  );
}
