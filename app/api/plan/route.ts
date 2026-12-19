import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/gemini';
import { resolveDestinationImage } from '@/lib/images';
import { PlanRequestInput, TripPlan } from '@/lib/types';

export const maxDuration = 60;

const ITINERARY_SCHEMA = {
  type: 'object',
  properties: {
    destination: { type: 'string' },
    region: { type: 'string' },
    tagline: { type: 'string' },
    summary: { type: 'string' },
    bestSeason: { type: 'string' },
    estimatedTotalCost: { type: 'number' },
    days: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          dayNumber: { type: 'integer' },
          title: { type: 'string' },
          summary: { type: 'string' },
          stops: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                timeOfDay: { type: 'string', enum: ['Morning', 'Afternoon', 'Evening'] },
                time: { type: 'string' },
                title: { type: 'string' },
                neighborhood: { type: 'string' },
                category: {
                  type: 'string',
                  enum: ['Walk', 'Culture', 'Dining', 'Stay', 'Transit', 'Nature'],
                },
                description: { type: 'string' },
                duration: { type: 'string' },
                estimatedCost: { type: 'number' },
                lat: { type: 'number' },
                lng: { type: 'number' },
                tip: { type: 'string' },
              },
              required: [
                'timeOfDay',
                'time',
                'title',
                'neighborhood',
                'category',
                'description',
                'duration',
                'estimatedCost',
                'lat',
                'lng',
              ],
            },
          },
        },
        required: ['dayNumber', 'title', 'summary', 'stops'],
      },
    },
    expenses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          amount: { type: 'number' },
          percentage: { type: 'number' },
          note: { type: 'string' },
        },
        required: ['category', 'amount', 'percentage', 'note'],
      },
    },
    recommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                heading: { type: 'string' },
                detail: { type: 'string' },
              },
              required: ['heading', 'detail'],
            },
          },
        },
        required: ['title', 'items'],
      },
    },
  },
  required: [
    'destination',
    'region',
    'tagline',
    'summary',
    'bestSeason',
    'estimatedTotalCost',
    'days',
    'expenses',
    'recommendations',
  ],
};

function sanitizeSlug(input: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 36);
  return `${clean || 'journey'}-${Date.now().toString(36)}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<PlanRequestInput>;
    const destination = (body.destination || '').trim();

    if (!destination) {
      return NextResponse.json(
        { error: 'Please enter a destination to plan your journey.' },
        { status: 400 }
      );
    }

    const daysCount = Math.min(Math.max(Number(body.daysCount) || 4, 1), 10);
    const travelers = Math.min(Math.max(Number(body.travelers) || 2, 1), 12);
    const pace = body.pace === 'Slow' || body.pace === 'Active' ? body.pace : 'Balanced';
    const budgetTier =
      body.budgetTier === 'Thoughtful' || body.budgetTier === 'Elevated'
        ? body.budgetTier
        : 'Mid-range';
    const currency =
      body.currency === 'INR' ||
      body.currency === 'EUR' ||
      body.currency === 'GBP' ||
      body.currency === 'JPY'
        ? body.currency
        : 'USD';
    const startMonth = (body.startMonth || '').trim();
    const interests = Array.isArray(body.interests)
      ? body.interests.filter((x) => typeof x === 'string').slice(0, 6)
      : [];
    const notes = (body.notes || '').trim().slice(0, 400);

    const ai = getGeminiClient();

    const prompt = [
      `Create a thoughtful, realistic, editorial travel itinerary for: ${destination}.`,
      `Duration: ${daysCount} day(s).`,
      `Travelers: ${travelers}.`,
      `Pace: ${pace}.`,
      `Budget level: ${budgetTier}.`,
      `Currency for ALL numbers (estimatedTotalCost, stop estimatedCost, expenses amounts): ${currency}.`,
      startMonth ? `Preferred travel month/season: ${startMonth}.` : '',
      interests.length ? `Interests to emphasize: ${interests.join(', ')}.` : '',
      notes ? `Additional traveler notes: ${notes}` : '',
      '',
      'Guidelines:',
      '- Give each day 3 carefully sequenced stops (Morning, Afternoon, Evening) on day 1..N-1, and 2-3 calm stops on the final day.',
      '- Include real, accurate neighborhoods, real landmarks/districts, and realistic approximate latitude and longitude coordinates (lat, lng) within the destination.',
      '- Never invent fake hotel ratings, star scores, reviews, or emojis.',
      '- Write in calm, human editorial magazine prose: concise, grounded, specific about light, walking rhythm, timing, and food.',
      '- Ensure expenses percentages sum to approximately 100 and expense amounts sum close to estimatedTotalCost for the entire group.',
      '- Include 2 contextual recommendation groups (e.g., "Where to stay" and "Practical rhythm"), each with 2 concise items.',
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the senior travel editor at WAYFINDER, an understated independent travel publication and itinerary studio. Write crisp, grounded, human-sounding itineraries without clichés, exclamation marks, or marketing buzzwords.',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ITINERARY_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Unable to generate an itinerary right now. Please try again.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const resolvedImage = resolveDestinationImage(`${parsed.destination || destination} ${parsed.region || ''}`);

    const safeTotal = Number(parsed.estimatedTotalCost) || 0;
    const trip: TripPlan = {
      id: sanitizeSlug(parsed.destination || destination),
      destination: parsed.destination || destination,
      region: parsed.region || '',
      tagline: parsed.tagline || 'A considered itinerary shaped around place and pace.',
      summary: parsed.summary || '',
      heroImage: resolvedImage.src,
      heroCaption: resolvedImage.caption,
      daysCount,
      travelers,
      pace,
      budgetTier,
      currency,
      bestSeason: parsed.bestSeason || startMonth || 'Year-round depending on preference',
      estimatedTotalCost: Math.round(safeTotal),
      costPerDay: Math.round(safeTotal / Math.max(daysCount, 1)),
      days: Array.isArray(parsed.days)
        ? parsed.days.map((d: any, dayIdx: number) => ({
            dayNumber: Number(d.dayNumber) || dayIdx + 1,
            title: String(d.title || `Day ${dayIdx + 1}`),
            summary: String(d.summary || ''),
            stops: Array.isArray(d.stops)
              ? d.stops.map((s: any, stopIdx: number) => ({
                  id: `stop-${dayIdx + 1}-${stopIdx + 1}`,
                  timeOfDay:
                    s.timeOfDay === 'Morning' ||
                    s.timeOfDay === 'Afternoon' ||
                    s.timeOfDay === 'Evening'
                      ? s.timeOfDay
                      : 'Afternoon',
                  time: String(s.time || '10:00'),
                  title: String(s.title || 'Local exploration'),
                  neighborhood: String(s.neighborhood || parsed.destination || destination),
                  category: ['Walk', 'Culture', 'Dining', 'Stay', 'Transit', 'Nature'].includes(
                    s.category
                  )
                    ? s.category
                    : 'Walk',
                  description: String(s.description || ''),
                  duration: String(s.duration || '2h'),
                  estimatedCost: Math.max(0, Math.round(Number(s.estimatedCost) || 0)),
                  lat: Number.isFinite(Number(s.lat)) ? Number(s.lat) : 0,
                  lng: Number.isFinite(Number(s.lng)) ? Number(s.lng) : 0,
                  tip: s.tip ? String(s.tip) : undefined,
                }))
              : [],
          }))
        : [],
      expenses: Array.isArray(parsed.expenses)
        ? parsed.expenses.map((e: any) => ({
            category: String(e.category || 'General'),
            amount: Math.max(0, Math.round(Number(e.amount) || 0)),
            percentage: Math.max(0, Math.min(100, Math.round(Number(e.percentage) || 0))),
            note: String(e.note || ''),
          }))
        : [],
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations.map((g: any) => ({
            title: String(g.title || 'Field notes'),
            items: Array.isArray(g.items)
              ? g.items.map((item: any) => ({
                  heading: String(item.heading || ''),
                  detail: String(item.detail || ''),
                }))
              : [],
          }))
        : [],
      createdAt: new Date().toISOString().slice(0, 10),
      source: 'generated',
      interests,
      notes,
    };

    return NextResponse.json({ trip });
  } catch (err: unknown) {
    console.error('Plan generation error:', err);
    const message =
      err instanceof Error ? err.message : 'Something went wrong while planning this journey.';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return NextResponse.json(
        {
          error:
            'The itinerary service could not authenticate. Please verify your Gemini API key in Settings > Secrets.',
        },
        { status: 500 }
      );
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return NextResponse.json(
        {
          error:
            'The itinerary service is temporarily at capacity. Please wait a moment and try again.',
        },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: 'Unable to craft this itinerary right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
