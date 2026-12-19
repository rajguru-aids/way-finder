'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Minus, Plus, RotateCcw } from 'lucide-react';
import { TripDay, ItineraryStop } from '@/lib/types';

interface RouteMapProps {
  destination: string;
  days: TripDay[];
}

interface PlottedStop {
  stop: ItineraryStop;
  dayNumber: number;
  dayTitle: string;
  sequence: number;
  x: number;
  y: number;
}

const VIEW_W = 800;
const VIEW_H = 480;
const PAD_X = 76;
const PAD_Y = 64;

export function RouteMap({ destination, days }: RouteMapProps) {
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all');
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const validStops = useMemo(() => {
    const rows: {
      stop: ItineraryStop;
      dayNumber: number;
      dayTitle: string;
      sequence: number;
    }[] = [];
    let seq = 1;
    for (const day of days) {
      for (const stop of day.stops) {
        if (
          Number.isFinite(stop.lat) &&
          Number.isFinite(stop.lng) &&
          !(stop.lat === 0 && stop.lng === 0)
        ) {
          rows.push({
            stop,
            dayNumber: day.dayNumber,
            dayTitle: day.title,
            sequence: seq,
          });
          seq += 1;
        }
      }
    }
    return rows;
  }, [days]);

  const filtered = useMemo(() => {
    if (selectedDay === 'all') return validStops;
    return validStops.filter((item) => item.dayNumber === selectedDay);
  }, [validStops, selectedDay]);

  const projection = useMemo(() => {
    const source = filtered.length > 0 ? filtered : validStops;
    if (source.length === 0) {
      return {
        plotted: [] as PlottedStop[],
        minLat: 0,
        maxLat: 1,
        minLng: 0,
        maxLng: 1,
      };
    }

    const lats = source.map((s) => s.stop.lat);
    const lngs = source.map((s) => s.stop.lng);
    let minLat = Math.min(...lats);
    let maxLat = Math.max(...lats);
    let minLng = Math.min(...lngs);
    let maxLng = Math.max(...lngs);

    const latSpan = Math.max(maxLat - minLat, 0.015);
    const lngSpan = Math.max(maxLng - minLng, 0.015);

    minLat -= latSpan * 0.16;
    maxLat += latSpan * 0.16;
    minLng -= lngSpan * 0.16;
    maxLng += lngSpan * 0.16;

    const midLatRad = (((minLat + maxLat) / 2) * Math.PI) / 180;
    const cosLat = Math.max(Math.cos(midLatRad), 0.35);

    const dataWidth = (maxLng - minLng) * cosLat;
    const dataHeight = maxLat - minLat;

    const usableW = VIEW_W - PAD_X * 2;
    const usableH = VIEW_H - PAD_Y * 2;
    const scale = Math.min(usableW / dataWidth, usableH / dataHeight);

    const renderedW = dataWidth * scale;
    const renderedH = dataHeight * scale;
    const offsetX = PAD_X + (usableW - renderedW) / 2;
    const offsetY = PAD_Y + (usableH - renderedH) / 2;

    const plotted: PlottedStop[] = source.map((item) => {
      const x = offsetX + (item.stop.lng - minLng) * cosLat * scale;
      const y = offsetY + (maxLat - item.stop.lat) * scale;
      return { ...item, x, y };
    });

    return { plotted, minLat, maxLat, minLng, maxLng };
  }, [filtered, validStops]);

  const activePoint = useMemo(() => {
    if (projection.plotted.length === 0) return null;
    if (activeStopId) {
      const found = projection.plotted.find((p) => p.stop.id === activeStopId);
      if (found) return found;
    }
    return projection.plotted[0];
  }, [projection.plotted, activeStopId]);

  if (validStops.length === 0) {
    return null;
  }

  const routePath = projection.plotted
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const formatCoord = (val: number, pos: string, neg: string) =>
    `${Math.abs(val).toFixed(2)}°${val >= 0 ? pos : neg}`;

  const centerX = VIEW_W / 2;
  const centerY = VIEW_H / 2;

  return (
    <div className="border-t border-b border-[#E8E1D4] py-10 lg:py-12">
      {/* Header & day filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54]">
            Route overview
          </p>
          <h2 className="mt-2 font-serif text-[28px] sm:text-[32px] font-normal text-[#252824]">
            Across {destination}
          </h2>
        </div>

        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar text-[13px] pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedDay('all');
              setActiveStopId(null);
            }}
            className={`whitespace-nowrap shrink-0 pb-1 border-b transition-colors cursor-pointer ${
              selectedDay === 'all'
                ? 'border-[#193D32] text-[#193D32] font-medium'
                : 'border-transparent text-[#565A54] hover:text-[#252824]'
            }`}
          >
            All days
          </button>
          {days.map((d) => (
            <button
              key={d.dayNumber}
              type="button"
              onClick={() => {
                setSelectedDay(d.dayNumber);
                setActiveStopId(null);
              }}
              className={`whitespace-nowrap shrink-0 pb-1 border-b transition-colors cursor-pointer tabular-nums ${
                selectedDay === d.dayNumber
                  ? 'border-[#193D32] text-[#193D32] font-medium'
                  : 'border-transparent text-[#565A54] hover:text-[#252824]'
              }`}
            >
              Day {String(d.dayNumber).padStart(2, '0')}
            </button>
          ))}
        </div>
      </div>

      {/* Cartographic map + Stop detail rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-8 relative bg-[#F1EDE4] border border-[#E8E1D4] overflow-hidden">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`Interactive route map of ${destination} showing itinerary stops`}
          >
            {/* Subtle cartographic paper tint */}
            <rect width={VIEW_W} height={VIEW_H} fill="#F1EDE4" />

            {/* Delicate contour curves inspired by archival topographic folios */}
            <g opacity="0.45" fill="none" stroke="#C9CEBF" strokeWidth="1">
              <path d="M -40 120 Q 160 80, 320 150 T 720 110 T 860 170" />
              <path d="M -40 175 Q 190 140, 370 210 T 760 185 T 860 220" />
              <path d="M -40 315 Q 200 280, 420 340 T 840 300" />
              <path d="M -40 375 Q 240 350, 460 395 T 860 365" />
            </g>

            {/* Hairline latitude/longitude graticule */}
            <g stroke="#DFD7C8" strokeWidth="1">
              <line x1={PAD_X} y1={115} x2={VIEW_W - PAD_X} y2={115} />
              <line x1={PAD_X} y1={240} x2={VIEW_W - PAD_X} y2={240} />
              <line x1={PAD_X} y1={365} x2={VIEW_W - PAD_X} y2={365} />
              <line x1={180} y1={PAD_Y - 12} x2={180} y2={VIEW_H - PAD_Y + 12} />
              <line x1={400} y1={PAD_Y - 12} x2={400} y2={VIEW_H - PAD_Y + 12} />
              <line x1={620} y1={PAD_Y - 12} x2={620} y2={VIEW_H - PAD_Y + 12} />
            </g>

            {/* Graticule margin labels */}
            <g
              fill="#6C7068"
              fontSize="10"
              fontFamily="var(--font-inter), sans-serif"
              letterSpacing="0.06em"
            >
              <text x="16" y="118">
                {formatCoord(projection.maxLat, 'N', 'S')}
              </text>
              <text x="16" y="368">
                {formatCoord(projection.minLat, 'N', 'S')}
              </text>
              <text x="180" y={VIEW_H - 18} textAnchor="middle">
                {formatCoord(projection.minLng, 'E', 'W')}
              </text>
              <text x="620" y={VIEW_H - 18} textAnchor="middle">
                {formatCoord(projection.maxLng, 'E', 'W')}
              </text>
            </g>

            {/* Zoomable route layer */}
            <g
              transform={`translate(${centerX} ${centerY}) scale(${zoom}) translate(${-centerX} ${-centerY})`}
              style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {projection.plotted.length > 1 && (
                <path
                  d={routePath}
                  fill="none"
                  stroke="#193D32"
                  strokeWidth={1.75 / zoom}
                  strokeDasharray={`${5 / zoom} ${4 / zoom}`}
                  opacity="0.72"
                />
              )}

              {projection.plotted.map((point) => {
                const isActive = activePoint?.stop.id === point.stop.id;
                return (
                  <g
                    key={point.stop.id}
                    transform={`translate(${point.x}, ${point.y})`}
                    onClick={() => setActiveStopId(point.stop.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Stop ${point.sequence}: ${point.stop.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveStopId(point.stop.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {isActive && (
                      <circle
                        r={19 / zoom}
                        fill="#193D32"
                        opacity="0.14"
                      />
                    )}
                    <circle
                      r={(isActive ? 12 : 9.5) / zoom}
                      fill={isActive ? '#193D32' : '#F8F7F2'}
                      stroke="#193D32"
                      strokeWidth={1.5 / zoom}
                    />
                    <text
                      y={3.5 / zoom}
                      textAnchor="middle"
                      fontSize={9.5 / zoom}
                      fontWeight="500"
                      fontFamily="var(--font-inter), sans-serif"
                      fill={isActive ? '#F8F7F2' : '#193D32'}
                    >
                      {point.sequence}
                    </text>

                    {isActive && (
                      <g transform={`translate(0, ${-20 / zoom})`}>
                        <text
                          textAnchor="middle"
                          fontSize={11 / zoom}
                          fontFamily="var(--font-playfair), Georgia, serif"
                          fill="#252824"
                          stroke="#F1EDE4"
                          strokeWidth={3 / zoom}
                          paintOrder="stroke"
                        >
                          {point.stop.neighborhood}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Minimalist north arrow */}
            <g transform="translate(752, 42)" fill="#565A54" stroke="#565A54">
              <line x1="0" y1="14" x2="0" y2="-8" strokeWidth="1" />
              <polyline points="-3.5,-3 0,-9 3.5,-3" fill="none" strokeWidth="1" />
              <text
                x="0"
                y="26"
                textAnchor="middle"
                fontSize="9"
                stroke="none"
                fontFamily="var(--font-inter), sans-serif"
                letterSpacing="0.1em"
              >
                N
              </text>
            </g>
          </svg>

          {/* Zoom controls */}
          <div className="absolute right-4 bottom-4 flex items-center bg-[#FFFFFF] border border-[#E8E1D4]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
              aria-label="Zoom out map"
              className="h-9 w-9 flex items-center justify-center text-[#252824] hover:bg-[#F8F7F2] transition-colors cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))}
              aria-label="Zoom in map"
              className="h-9 w-9 flex items-center justify-center border-l border-[#E8E1D4] text-[#252824] hover:bg-[#F8F7F2] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset map view"
              className="h-9 w-9 flex items-center justify-center border-l border-[#E8E1D4] text-[#252824] hover:bg-[#F8F7F2] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Active stop detail rail */}
        <div className="lg:col-span-4 flex flex-col justify-between bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-7">
          {activePoint ? (
            <div>
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#565A54] tabular-nums">
                Stop {String(activePoint.sequence).padStart(2, '0')} · Day{' '}
                {String(activePoint.dayNumber).padStart(2, '0')} · {activePoint.stop.time}
              </p>
              <h3 className="mt-3 font-serif text-[22px] font-normal leading-[1.25] text-[#252824]">
                {activePoint.stop.title}
              </h3>
              <p className="mt-1.5 text-[13px] text-[#193D32]">
                {activePoint.stop.neighborhood}
              </p>
              <p className="mt-4 text-[14px] leading-[1.65] text-[#565A54]">
                {activePoint.stop.description}
              </p>

              <p className="mt-5 text-[12px] text-[#565A54] tabular-nums">
                {activePoint.stop.lat.toFixed(4)}°, {activePoint.stop.lng.toFixed(4)}°
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${activePoint.stop.lat},${activePoint.stop.lng}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#193D32] hover:opacity-75 transition-opacity"
              >
                <span>Open coordinates in Maps</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </div>
          ) : null}

          {/* Quick stop jumper list */}
          <div className="mt-8 pt-5 border-t border-[#E8E1D4] max-h-48 overflow-y-auto">
            <ul className="space-y-2 text-[13px]">
              {projection.plotted.map((p) => {
                const isSelected = activePoint?.stop.id === p.stop.id;
                return (
                  <li key={p.stop.id}>
                    <button
                      type="button"
                      onClick={() => setActiveStopId(p.stop.id)}
                      className={`w-full flex items-baseline gap-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'text-[#193D32] font-medium'
                          : 'text-[#565A54] hover:text-[#252824]'
                      }`}
                    >
                      <span className="text-[11px] tabular-nums shrink-0 w-5">
                        {String(p.sequence).padStart(2, '0')}
                      </span>
                      <span className="truncate">{p.stop.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
