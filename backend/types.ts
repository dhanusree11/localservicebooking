export type UrgencyLevel = 'Standard' | 'Priority' | 'Emergency';
export type BookingStatus = 'Pending' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';
export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Emergency';
export type SortMode = 'recommended' | 'rating' | 'price';

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
  imageUrl?: string;
  basePrice: number;
  priceRange: [number, number];
  avgDurationMinutes: number;
  popularTasks: string[];
  demandLevel: 'Normal' | 'High' | 'Peak';
}

export interface AvailabilitySlot {
  id: string;
  dayLabel: string;
  dateISO: string;
  timeWindow: string;
  isPeak: boolean;
  discountPercent: number;
}

export interface Provider {
  id: string;
  name: string;
  initials: string;
  accentHue: string;
  headline: string;
  bio: string;
  categorySlug: string;
  categoryName: string;
  area: string;
  city: string;
  verified: boolean;
  backgroundChecked: boolean;
  insured: boolean;
  yearsExperience: number;
  hourlyRate: number;
  baseVisitFee: number;
  rating: number;
  reviewCount: number;
  completionRate: number;
  onTimeRate: number;
  responseTimeMinutes: number;
  completedJobs: number;
  skills: string[];
  availabilitySlots: AvailabilitySlot[];
}

export interface PriceBreakdown {
  baseServiceFee: number;
  visitDiagnosticFee: number;
  demandAdjustment: number;
  urgencySurcharge: number;
  offPeakDiscount: number;
  platformProtectionFee: number;
  estimatedTotal: number;
  estimatedRange: [number, number];
  demandLabel: string;
  isOffPeak: boolean;
  savingsNote: string | null;
  offPeakAlternatives: Array<{
    dayLabel: string;
    dateISO: string;
    timeWindow: string;
    estimatedTotal: number;
    savingsAmount: number;
  }>;
}

export interface Booking {
  id: string;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  area: string;
  providerId: string;
  providerName: string;
  categorySlug: string;
  categoryName: string;
  serviceTitle: string;
  scheduledDate: string;
  timeSlot: string;
  urgency: UrgencyLevel;
  status: BookingStatus;
  totalPrice: number;
  priceBreakdown: PriceBreakdown;
  notes: string;
  diagnosisSummary?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  providerId: string;
  customerName: string;
  rating: number;
  serviceTitle: string;
  comment: string;
  createdAt: string;
  verifiedBooking: boolean;
  flaggedSpamPattern?: boolean;
}

export type UserRole = 'customer' | 'provider';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  area: string;
  role: UserRole;
  providerId?: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export type PublicUser = Omit<UserRecord, 'passwordHash' | 'passwordSalt'>;

export interface DatabaseState {
  categories: ServiceCategory[];
  providers: Provider[];
  bookings: Booking[];
  reviews: Review[];
  users?: UserRecord[];
  seededAt: string;
}

export interface RecommendedProvider extends Provider {
  matchScore: number;
  matchReason: string;
  scoreBreakdown: {
    ratingSignal: number;
    reliabilitySignal: number;
    proximitySignal: number;
    priceFairnessSignal: number;
    availabilitySignal: number;
  };
}

export interface VisualDiagnosisResult {
  detectedIssue: string;
  summary: string;
  severity: SeverityLevel;
  estimatedTime: string;
  estimatedPriceRange: [number, number];
  recommendedCategorySlug: string;
  recommendedCategoryName: string;
  recommendedTask: string;
  safetyPrecautions: string[];
  aiPowered: boolean;
}

export interface ReviewInsightsResult {
  providerId: string;
  overallSentiment: 'Overwhelmingly Positive' | 'Positive' | 'Mixed' | 'Needs Attention';
  trustScore: number;
  authenticReviewCount: number;
  flaggedReviewCount: number;
  flaggedReviewIds: string[];
  flaggedReasons: Array<{ reviewId: string; reason: string }>;
  strengths: string[];
  watchOuts: string[];
  summary: string;
  aiPowered: boolean;
}

export interface ConciergeAutoFill {
  categorySlug: string;
  categoryName: string;
  serviceTitle: string;
  urgency: UrgencyLevel;
  area?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  notes: string;
  recommendedProviderId?: string;
  recommendedProviderName?: string;
}

export interface ConciergeResponse {
  reply: string;
  followUpQuestions: string[];
  autoFillBooking?: ConciergeAutoFill | null;
  matchedProviders: Array<{
    id: string;
    name: string;
    categoryName: string;
    area: string;
    rating: number;
    baseVisitFee: number;
    matchScore: number;
  }>;
  aiPowered: boolean;
}
