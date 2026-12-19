import { TripPlan } from './types';

const GENERATED_KEY = 'wayfinder_generated_trips_v1';
const BOOKMARKS_KEY = 'wayfinder_bookmarked_ids_v1';
const STORAGE_EVENT = 'wayfinder-storage-change';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function notifyStorage(): void {
  if (isBrowser()) {
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }
}

export function subscribeStorage(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === GENERATED_KEY || e.key === BOOKMARKS_KEY) {
      callback();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

export function getGeneratedTripsRaw(): string {
  if (!isBrowser()) return '[]';
  try {
    return window.localStorage.getItem(GENERATED_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

export function getBookmarksRaw(): string {
  if (!isBrowser()) return '[]';
  try {
    return window.localStorage.getItem(BOOKMARKS_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

export function getGeneratedTrips(): TripPlan[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(GENERATED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGeneratedTrip(trip: TripPlan): void {
  if (!isBrowser()) return;
  try {
    const existing = getGeneratedTrips().filter((t) => t.id !== trip.id);
    const updated = [trip, ...existing].slice(0, 24);
    window.localStorage.setItem(GENERATED_KEY, JSON.stringify(updated));
    const current = new Set(getBookmarkedIds());
    current.add(trip.id);
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(current)));
    notifyStorage();
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function deleteGeneratedTrip(id: string): void {
  if (!isBrowser()) return;
  try {
    const existing = getGeneratedTrips().filter((t) => t.id !== id);
    window.localStorage.setItem(GENERATED_KEY, JSON.stringify(existing));
    const current = getBookmarkedIds().filter((item) => item !== id);
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(current));
    notifyStorage();
  } catch {
    // Ignore
  }
}

export function getGeneratedTripById(id: string): TripPlan | null {
  return getGeneratedTrips().find((t) => t.id === id) ?? null;
}

export function getBookmarkedIds(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addBookmark(id: string): void {
  if (!isBrowser()) return;
  try {
    const current = new Set(getBookmarkedIds());
    current.add(id);
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(current)));
    notifyStorage();
  } catch {
    // Ignore
  }
}

export function removeBookmark(id: string): void {
  if (!isBrowser()) return;
  try {
    const current = getBookmarkedIds().filter((item) => item !== id);
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(current));
    notifyStorage();
  } catch {
    // Ignore
  }
}

export function toggleBookmark(id: string): boolean {
  const current = new Set(getBookmarkedIds());
  if (current.has(id)) {
    current.delete(id);
    if (isBrowser()) {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(current)));
      notifyStorage();
    }
    return false;
  }
  current.add(id);
  if (isBrowser()) {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(current)));
    notifyStorage();
  }
  return true;
}
