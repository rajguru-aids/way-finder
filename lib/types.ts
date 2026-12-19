export type TravelPace = 'Slow' | 'Balanced' | 'Active';
export type BudgetTier = 'Thoughtful' | 'Mid-range' | 'Elevated';
export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'JPY';

export interface ItineraryStop {
  id: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  time: string;
  title: string;
  neighborhood: string;
  category: 'Walk' | 'Culture' | 'Dining' | 'Stay' | 'Transit' | 'Nature';
  description: string;
  duration: string;
  estimatedCost: number;
  lat: number;
  lng: number;
  tip?: string;
}

export interface TripDay {
  dayNumber: number;
  title: string;
  summary: string;
  stops: ItineraryStop[];
}

export interface ExpenseItem {
  category: string;
  amount: number;
  percentage: number;
  note: string;
}

export interface RecommendationGroup {
  title: string;
  items: {
    heading: string;
    detail: string;
  }[];
}

export interface TripPlan {
  id: string;
  destination: string;
  region: string;
  tagline: string;
  summary: string;
  heroImage: string;
  heroCaption: string;
  daysCount: number;
  travelers: number;
  pace: TravelPace;
  budgetTier: BudgetTier;
  currency: CurrencyCode;
  bestSeason: string;
  estimatedTotalCost: number;
  costPerDay: number;
  days: TripDay[];
  expenses: ExpenseItem[];
  recommendations: RecommendationGroup[];
  createdAt: string;
  source: 'curated' | 'generated';
  interests?: string[];
  notes?: string;
}

export interface PlanRequestInput {
  destination: string;
  daysCount: number;
  travelers: number;
  pace: TravelPace;
  budgetTier: BudgetTier;
  currency: CurrencyCode;
  startMonth?: string;
  interests?: string[];
  notes?: string;
}
