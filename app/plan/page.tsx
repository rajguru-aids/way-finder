import { Suspense } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PlannerForm } from '@/components/PlannerForm';

export default function PlanPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2]">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-24 lg:pb-32">
        <div className="max-w-2xl pb-12 border-b border-[#E8E1D4]">
          <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#565A54]">
            Trip planner
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[#252824]">
            Plan this journey.
          </h1>
          <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.65] text-[#565A54]">
            Tell us where you are drawn to and how slowly you like to move. We will
            shape the days around geography, light, and realistic local budgets.
          </p>
        </div>

        <div className="mt-14">
          <Suspense
            fallback={
              <div className="py-12 text-[14px] text-[#565A54]">Loading planner…</div>
            }
          >
            <PlannerForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
