import { db } from '../../data/store.ts';
import type { PriceBreakdown, UrgencyLevel } from '../../types.ts';

interface EstimateInput {
  categorySlug: string;
  providerId?: string;
  dateISO?: string;
  timeSlot?: string;
  urgency?: UrgencyLevel;
}

const PEAK_WINDOWS = ['10:30 AM - 12:30 PM', '04:00 PM - 06:00 PM'];
const OFF_PEAK_WINDOWS = [
  { timeWindow: '08:00 AM - 10:00 AM', discountPct: 0.15 },
  { timeWindow: '01:30 PM - 03:30 PM', discountPct: 0.12 },
];

export function estimateFairPrice(input: EstimateInput): PriceBreakdown {
  const category =
    db.getCategories().find((c) => c.slug === input.categorySlug) || db.getCategories()[0];
  const provider = input.providerId ? db.getProviderById(input.providerId) : undefined;

  const baseServiceFee = provider ? provider.hourlyRate : category.basePrice;
  const visitDiagnosticFee = provider ? provider.baseVisitFee : 49;

  // Demand adjustment based on category demand + weekend/peak window
  const timeSlot = input.timeSlot || '10:30 AM - 12:30 PM';
  const dateISO = input.dateISO || '2026-12-17';
  const dayOfWeek = new Date(`${dateISO}T12:00:00Z`).getUTCDay(); // 0=Sun, 6=Sat
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const isPeakSlot = PEAK_WINDOWS.includes(timeSlot);
  const offPeakEntry = OFF_PEAK_WINDOWS.find((w) => w.timeWindow === timeSlot);
  const isOffPeak = Boolean(offPeakEntry) && input.urgency !== 'Emergency';

  let demandAdjustment = 0;
  if (category.demandLevel === 'Peak' && isPeakSlot) {
    demandAdjustment += 12;
  } else if (category.demandLevel === 'High' && isPeakSlot) {
    demandAdjustment += 6;
  }
  if (isWeekend && !isOffPeak) {
    demandAdjustment += 10;
  }

  const urgency: UrgencyLevel = input.urgency || 'Standard';
  const urgencySurcharge = urgency === 'Priority' ? 20 : urgency === 'Emergency' ? 45 : 0;

  const offPeakDiscount = isOffPeak && offPeakEntry
    ? Math.round(baseServiceFee * offPeakEntry.discountPct)
    : 0;

  const platformProtectionFee = 8;

  const estimatedTotal = Math.max(
    45,
    baseServiceFee +
      visitDiagnosticFee +
      demandAdjustment +
      urgencySurcharge -
      offPeakDiscount +
      platformProtectionFee
  );

  const estimatedRange: [number, number] = [
    Math.max(45, estimatedTotal - 10),
    estimatedTotal + Math.round(baseServiceFee * 0.35),
  ];

  const demandLabel = isOffPeak
    ? 'Off-Peak Saver Window'
    : category.demandLevel === 'Peak' || isPeakSlot
    ? 'High-Demand Window'
    : 'Standard Fair Rate';

  // Compute off-peak alternatives so user sees exact dollar savings
  const offPeakAlternatives = OFF_PEAK_WINDOWS.map((win) => {
    const altDiscount = Math.round(baseServiceFee * win.discountPct);
    const altTotal = Math.max(
      45,
      baseServiceFee + visitDiagnosticFee + urgencySurcharge - altDiscount + platformProtectionFee
    );
    const savingsAmount = Math.max(0, estimatedTotal - altTotal);
    return {
      dayLabel: dateISO === '2026-12-17' ? 'Tomorrow' : dateISO,
      dateISO,
      timeWindow: win.timeWindow,
      estimatedTotal: altTotal,
      savingsAmount,
    };
  }).filter((alt) => alt.timeWindow !== timeSlot && alt.savingsAmount > 0);

  const savingsNote = isOffPeak
    ? `Off-peak discount applied: you save $${offPeakDiscount} on base labor.`
    : offPeakAlternatives.length > 0
    ? `Switch to ${offPeakAlternatives[0].timeWindow} to save $${offPeakAlternatives[0].savingsAmount}.`
    : null;

  return {
    baseServiceFee,
    visitDiagnosticFee,
    demandAdjustment,
    urgencySurcharge,
    offPeakDiscount,
    platformProtectionFee,
    estimatedTotal,
    estimatedRange,
    demandLabel,
    isOffPeak,
    savingsNote,
    offPeakAlternatives,
  };
}
