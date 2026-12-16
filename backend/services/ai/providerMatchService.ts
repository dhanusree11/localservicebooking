import { db } from '../../data/store.ts';
import type { RecommendedProvider, SortMode } from '../../types.ts';

interface MatchQuery {
  category?: string;
  area?: string;
  query?: string;
  sort?: SortMode;
  urgency?: string;
}

const ADJACENT_AREAS: Record<string, string[]> = {
  Downtown: ['Midtown', 'Harborview', 'Westside'],
  Midtown: ['Downtown', 'North Hills', 'Oakridge'],
  Westside: ['Downtown', 'Harborview', 'Oakridge'],
  'North Hills': ['Midtown', 'Oakridge'],
  Harborview: ['Downtown', 'Westside'],
  Oakridge: ['Midtown', 'Westside', 'North Hills'],
};

export function recommendProviders(params: MatchQuery): RecommendedProvider[] {
  const allCategoryProviders = db.getProviders({
    category: params.category,
    query: params.query,
  });

  // Compute category median hourly rate for price fairness scoring
  const rates = allCategoryProviders.map((p) => p.hourlyRate).sort((a, b) => a - b);
  const medianRate = rates.length > 0 ? rates[Math.floor(rates.length / 2)] : 80;

  const targetArea = params.area && params.area !== 'all' ? params.area : null;

  const scored: RecommendedProvider[] = allCategoryProviders.map((provider) => {
    // 1. Rating & review volume (30%)
    const reviewConfidence = Math.min(1, provider.reviewCount / 160);
    const normalizedRating = Math.max(0, (provider.rating - 3.8) / 1.2);
    const ratingSignal = Math.round((normalizedRating * 0.72 + reviewConfidence * 0.28) * 100);

    // 2. Historical completion & on-time reliability (25%)
    const reliabilitySignal = Math.round(
      (provider.completionRate * 0.55 + provider.onTimeRate * 0.45) * 100
    );

    // 3. Neighborhood proximity (20%)
    let proximitySignal = 78;
    if (targetArea) {
      if (provider.area.toLowerCase() === targetArea.toLowerCase()) {
        proximitySignal = 100;
      } else if (ADJACENT_AREAS[targetArea]?.includes(provider.area)) {
        proximitySignal = 82;
      } else {
        proximitySignal = 64;
      }
    }

    // 4. Price fairness (15%)
    const rateRatio = medianRate / Math.max(provider.hourlyRate, 30);
    const priceFairnessSignal = Math.round(Math.min(100, Math.max(60, rateRatio * 88)));

    // 5. Availability & fast response (10%)
    const speedScore = Math.max(0.5, 1 - provider.responseTimeMinutes / 60);
    const slotScore = Math.min(1, provider.availabilitySlots.length / 8);
    const availabilitySignal = Math.round((speedScore * 0.65 + slotScore * 0.35) * 100);

    const verifiedBonus = provider.verified ? 2 : -4;
    const rawScore =
      ratingSignal * 0.3 +
      reliabilitySignal * 0.25 +
      proximitySignal * 0.2 +
      priceFairnessSignal * 0.15 +
      availabilitySignal * 0.1 +
      verifiedBonus;

    const matchScore = Math.min(99, Math.max(72, Math.round(rawScore)));

    // Build concise human explanation
    const reasons: string[] = [];
    if (targetArea && provider.area.toLowerCase() === targetArea.toLowerCase()) {
      reasons.push(`Based in ${provider.area}`);
    } else if (provider.rating >= 4.9) {
      reasons.push(`Top-rated in ${provider.area}`);
    } else {
      reasons.push(`Serving ${provider.area}`);
    }
    reasons.push(`${Math.round(provider.onTimeRate * 100)}% on-time`);
    if (provider.responseTimeMinutes <= 14) {
      reasons.push(`${provider.responseTimeMinutes}m avg reply`);
    } else if (priceFairnessSignal >= 90) {
      reasons.push('Fair-rate value');
    }

    return {
      ...provider,
      matchScore,
      matchReason: reasons.slice(0, 3).join(' · '),
      scoreBreakdown: {
        ratingSignal,
        reliabilitySignal,
        proximitySignal,
        priceFairnessSignal,
        availabilitySignal,
      },
    };
  });

  // Optional strict area filter if requested? Wait: keep area providers first, or filter if user picked specific area
  const filtered =
    targetArea && scored.some((p) => p.area.toLowerCase() === targetArea.toLowerCase())
      ? scored.filter(
          (p) =>
            p.area.toLowerCase() === targetArea.toLowerCase() ||
            ADJACENT_AREAS[targetArea]?.includes(p.area)
        )
      : scored;

  const sortMode = params.sort || 'recommended';
  if (sortMode === 'rating') {
    return filtered.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  }
  if (sortMode === 'price') {
    return filtered.sort(
      (a, b) => a.baseVisitFee + a.hourlyRate - (b.baseVisitFee + b.hourlyRate)
    );
  }
  return filtered.sort((a, b) => b.matchScore - a.matchScore || b.rating - a.rating);
}
