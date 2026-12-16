import type {
  AuthUser,
  AvailabilitySlot,
  Booking,
  BookingStatus,
  ConciergeResponse,
  PriceBreakdown,
  Provider,
  RecommendedProvider,
  Review,
  ReviewInsightsResult,
  ServiceCategory,
  SortMode,
  UrgencyLevel,
  UserRole,
  VisualDiagnosisResult,
} from '../types';

let inMemoryAuthToken: string | null = null;

export function setApiAuthToken(token: string | null) {
  inMemoryAuthToken = token;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (inMemoryAuthToken) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  const res = await fetch(url, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    area: string;
    password: string;
    role: UserRole;
    categorySlug?: string;
    headline?: string;
    hourlyRate?: number;
  }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: AuthUser }>('/api/auth/me'),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  getMyProviderProfile: () => request<{ provider: Provider }>('/api/provider/me'),

  updateMyProviderProfile: (payload: {
    headline?: string;
    bio?: string;
    area?: string;
    hourlyRate?: number;
    baseVisitFee?: number;
    skills?: string[];
    availabilitySlots?: AvailabilitySlot[];
  }) =>
    request<{ provider: Provider }>('/api/provider/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getCategories: () => request<{ categories: ServiceCategory[] }>('/api/categories'),

  recommendProviders: (params: {
    category?: string;
    area?: string;
    query?: string;
    sort?: SortMode;
  }) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    if (params.area) qs.set('area', params.area);
    if (params.query) qs.set('query', params.query);
    if (params.sort) qs.set('sort', params.sort);
    return request<{ providers: RecommendedProvider[] }>(
      `/api/ai/recommend-providers?${qs.toString()}`
    );
  },

  getProviderDetail: (id: string) =>
    request<{ provider: Provider; reviews: Review[] }>(`/api/providers/${encodeURIComponent(id)}`),

  getReviewInsights: (providerId: string) =>
    request<{ insights: ReviewInsightsResult }>(
      `/api/ai/review-insights/${encodeURIComponent(providerId)}`
    ),

  estimatePrice: (payload: {
    categorySlug: string;
    providerId?: string;
    dateISO?: string;
    timeSlot?: string;
    urgency?: UrgencyLevel;
  }) =>
    request<{ estimate: PriceBreakdown }>('/api/ai/estimate-price', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getBookings: (params?: { customerEmail?: string; providerId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.customerEmail) qs.set('customerEmail', params.customerEmail);
    if (params?.providerId) qs.set('providerId', params.providerId);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ bookings: Booking[] }>(`/api/bookings${suffix}`);
  },

  createBooking: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    area: string;
    providerId: string;
    serviceTitle: string;
    scheduledDate: string;
    timeSlot: string;
    urgency: UrgencyLevel;
    notes: string;
    diagnosisSummary?: string;
  }) =>
    request<{ booking: Booking }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBookingStatus: (bookingId: string, status: BookingStatus) =>
    request<{ booking: Booking }>(`/api/bookings/${encodeURIComponent(bookingId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  createReview: (payload: {
    providerId: string;
    customerName: string;
    rating: number;
    serviceTitle: string;
    comment: string;
  }) =>
    request<{ review: Review }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  chatConcierge: (payload: {
    message: string;
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    area?: string;
  }) =>
    request<ConciergeResponse>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  diagnoseImage: (payload: { imageBase64: string; mimeType: string; note?: string }) =>
    request<{ diagnosis: VisualDiagnosisResult }>('/api/ai/diagnose-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
