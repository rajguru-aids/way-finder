import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-[#E8E1D4] bg-[#F8F7F2]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 items-start">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="font-serif text-[20px] font-medium tracking-[0.09em] text-[#193D32]"
            >
              WAYFINDER
            </Link>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#565A54]">
              Quiet itineraries built around morning light, walkable neighborhoods,
              and realistic budgets.
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3 text-[13px] text-[#252824]">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54] mb-1">
              Explore
            </p>
            <Link href="/#destinations" className="hover:text-[#193D32] transition-colors w-fit">
              Curated destinations
            </Link>
            <Link href="/plan" className="hover:text-[#193D32] transition-colors w-fit">
              Trip planner
            </Link>
            <Link href="/trips" className="hover:text-[#193D32] transition-colors w-fit">
              Your trips
            </Link>
          </div>

          <div className="md:col-span-4 flex flex-col gap-3 text-[13px] text-[#252824]">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54] mb-1">
              Sample itineraries
            </p>
            <Link href="/trips/kyoto-autumn-lanes" className="hover:text-[#193D32] transition-colors w-fit">
              Kyoto — 5 days
            </Link>
            <Link href="/trips/kerala-backwaters-kochi" className="hover:text-[#193D32] transition-colors w-fit">
              Kerala Backwaters — 4 days
            </Link>
            <Link href="/trips/jaipur-sandstone-light" className="hover:text-[#193D32] transition-colors w-fit">
              Jaipur — 4 days
            </Link>
            <Link href="/trips/himalayan-valley-pause" className="hover:text-[#193D32] transition-colors w-fit">
              Dharamshala & Kangra — 4 days
            </Link>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#E8E1D4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[12px] text-[#565A54]">
          <p>© {new Date().getFullYear()} Wayfinder. All itineraries saved locally in your browser.</p>
          <p>Editorial travel planning</p>
        </div>
      </div>
    </footer>
  );
}
