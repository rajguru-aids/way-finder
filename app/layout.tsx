import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WAYFINDER — Considered Travel Planning',
  description:
    'An editorial travel planner for considered journeys, day-by-day itineraries, route maps, and realistic expense planning.',
  openGraph: {
    title: 'WAYFINDER — Considered Travel Planning',
    description:
      'An editorial travel planner for considered journeys, day-by-day itineraries, route maps, and realistic expense planning.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WAYFINDER — Considered Travel Planning',
    description:
      'An editorial travel planner for considered journeys, day-by-day itineraries, route maps, and realistic expense planning.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#F8F7F2] text-[#252824] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
