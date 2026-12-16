import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AvailabilitySlot,
  Booking,
  BookingStatus,
  DatabaseState,
  Provider,
  Review,
  ServiceCategory,
  UserRecord,
} from '../types.ts';
import { buildProfessionalSeedData } from '../scripts/seedProfessionalData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, 'db.json');

let memoryCache: DatabaseState | null = null;

function ensureLoaded(): DatabaseState {
  if (memoryCache) return memoryCache;
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      memoryCache = JSON.parse(raw) as DatabaseState;
      if (!Array.isArray(memoryCache.users)) {
        memoryCache.users = [];
      }
      return memoryCache;
    } catch {
      // Fallback to fresh seed if db.json is malformed
    }
  }
  const fresh = buildProfessionalSeedData() as unknown as DatabaseState;
  fresh.users = [];
  persist(fresh);
  return fresh;
}

function persist(state: DatabaseState): void {
  memoryCache = state;
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[Store] Failed to write db.json:', err);
  }
}

export const db = {
  getCategories(): ServiceCategory[] {
    return ensureLoaded().categories;
  },

  getProviders(filters?: { category?: string; area?: string; query?: string }): Provider[] {
    let list = ensureLoaded().providers;
    if (filters?.category && filters.category !== 'all') {
      list = list.filter((p) => p.categorySlug === filters.category);
    }
    if (filters?.area && filters.area !== 'all') {
      list = list.filter((p) => p.area.toLowerCase() === filters.area!.toLowerCase());
    }
    if (filters?.query && filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.headline.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list;
  },

  getProviderById(id: string): Provider | undefined {
    return ensureLoaded().providers.find((p) => p.id === id);
  },

  getBookings(filters?: { customerEmail?: string; providerId?: string }): Booking[] {
    let list = ensureLoaded().bookings;
    if (filters?.customerEmail) {
      list = list.filter((b) => b.customerEmail.toLowerCase() === filters.customerEmail!.toLowerCase());
    }
    if (filters?.providerId) {
      list = list.filter((b) => b.providerId === filters.providerId);
    }
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createBooking(booking: Booking): Booking {
    const state = ensureLoaded();
    state.bookings.unshift(booking);
    persist(state);
    return booking;
  },

  updateBookingStatus(id: string, status: BookingStatus): Booking | null {
    const state = ensureLoaded();
    const target = state.bookings.find((b) => b.id === id);
    if (!target) return null;
    target.status = status;
    persist(state);
    return target;
  },

  getReviewsByProvider(providerId: string): Review[] {
    return ensureLoaded()
      .reviews.filter((r) => r.providerId === providerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  addReview(review: Review): Review {
    const state = ensureLoaded();
    state.reviews.unshift(review);
    const prov = state.providers.find((p) => p.id === review.providerId);
    if (prov) {
      const provReviews = state.reviews.filter((r) => r.providerId === prov.id && !r.flaggedSpamPattern);
      const avg =
        provReviews.length > 0
          ? provReviews.reduce((sum, r) => sum + r.rating, 0) / provReviews.length
          : prov.rating;
      prov.reviewCount += 1;
      prov.rating = Number(avg.toFixed(2));
    }
    persist(state);
    return review;
  },

  getUserByEmail(email: string): UserRecord | undefined {
    const state = ensureLoaded();
    return (state.users || []).find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  },

  getUserById(id: string): UserRecord | undefined {
    const state = ensureLoaded();
    return (state.users || []).find((u) => u.id === id);
  },

  createUser(user: UserRecord): UserRecord {
    const state = ensureLoaded();
    state.users = state.users || [];
    state.users.push(user);
    persist(state);
    return user;
  },

  createProvider(provider: Provider): Provider {
    const state = ensureLoaded();
    state.providers.unshift(provider);
    persist(state);
    return provider;
  },

  updateProviderProfile(
    providerId: string,
    patch: Partial<
      Pick<Provider, 'headline' | 'bio' | 'area' | 'hourlyRate' | 'baseVisitFee' | 'skills'>
    > & { availabilitySlots?: AvailabilitySlot[] }
  ): Provider | null {
    const state = ensureLoaded();
    const prov = state.providers.find((p) => p.id === providerId);
    if (!prov) return null;
    if (typeof patch.headline === 'string') prov.headline = patch.headline;
    if (typeof patch.bio === 'string') prov.bio = patch.bio;
    if (typeof patch.area === 'string') prov.area = patch.area;
    if (typeof patch.hourlyRate === 'number' && Number.isFinite(patch.hourlyRate)) {
      prov.hourlyRate = Math.max(25, Math.round(patch.hourlyRate));
    }
    if (typeof patch.baseVisitFee === 'number' && Number.isFinite(patch.baseVisitFee)) {
      prov.baseVisitFee = Math.max(20, Math.round(patch.baseVisitFee));
    }
    if (Array.isArray(patch.skills)) {
      prov.skills = patch.skills.slice(0, 8);
    }
    if (Array.isArray(patch.availabilitySlots)) {
      prov.availabilitySlots = patch.availabilitySlots;
    }
    persist(state);
    return prov;
  },

  resetSeed(): DatabaseState {
    const fresh = buildProfessionalSeedData() as unknown as DatabaseState;
    fresh.users = [];
    persist(fresh);
    return fresh;
  },
};
