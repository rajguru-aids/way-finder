'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F2]/95 border-b border-[#E8E1D4]">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single wordmark */}
        <Link
          href="/"
          className="font-serif text-[20px] font-medium tracking-[0.09em] text-[#193D32] whitespace-nowrap shrink-0"
        >
          WAYFINDER
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] font-normal tracking-[0.02em] text-[#252824]"
        >
          <Link
            href="/#destinations"
            className="nav-link-underline whitespace-nowrap shrink-0 py-1 hover:text-[#193D32] transition-colors"
            data-active={pathname === '/' ? 'false' : 'false'}
          >
            Destinations
          </Link>
          <Link
            href="/plan"
            className="nav-link-underline whitespace-nowrap shrink-0 py-1 hover:text-[#193D32] transition-colors"
            data-active={isActive('/plan') ? 'true' : 'false'}
          >
            Planner
          </Link>
          <Link
            href="/trips"
            className="nav-link-underline whitespace-nowrap shrink-0 py-1 hover:text-[#193D32] transition-colors"
            data-active={isActive('/trips') ? 'true' : 'false'}
          >
            Your trips
          </Link>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <Link
            href="/plan"
            className="bg-[#193D32] px-5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[#F8F7F2] hover:bg-[#133027] transition-colors whitespace-nowrap shrink-0 rounded-[2px]"
          >
            Plan a journey
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden flex h-11 w-11 items-center justify-center text-[#252824] -mr-2"
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#E8E1D4] bg-[#F8F7F2]"
          >
            <nav className="flex flex-col px-5 py-6 gap-1">
              <Link
                href="/#destinations"
                onClick={() => setOpenPath(null)}
                className="py-3 text-[15px] text-[#252824] border-b border-[#E8E1D4]/70"
              >
                Destinations
              </Link>
              <Link
                href="/plan"
                className="py-3 text-[15px] text-[#252824] border-b border-[#E8E1D4]/70"
              >
                Planner
              </Link>
              <Link
                href="/trips"
                className="py-3 text-[15px] text-[#252824] border-b border-[#E8E1D4]/70"
              >
                Your trips
              </Link>
              <Link
                href="/plan"
                className="mt-4 bg-[#193D32] px-5 py-3 text-center text-[14px] font-medium text-[#F8F7F2] rounded-[2px]"
              >
                Plan a journey
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
