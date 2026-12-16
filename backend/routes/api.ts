import { Router } from 'express';
import { db } from '../data/store.ts';
import { attachOptionalUser, authenticate, authorizeRole } from '../middleware/auth.ts';
import { authenticateUser, registerUser } from '../services/authService.ts';
import { handleConciergeChat } from '../services/ai/conciergeService.ts';
import { estimateFairPrice } from '../services/ai/priceEstimatorService.ts';
import { recommendProviders } from '../services/ai/providerMatchService.ts';
import { getReviewInsights } from '../services/ai/reviewIntelligenceService.ts';
import { diagnoseIssueImage } from '../services/ai/visualDiagnosisService.ts';
import type { AvailabilitySlot, Booking, BookingStatus, SortMode, UrgencyLevel, UserRole } from '../types.ts';

export const apiRouter = Router();

const VALID_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];
const VALID_URGENCIES: UrgencyLevel[] = ['Standard', 'Priority', 'Emergency'];

const VALID_ROLES: UserRole[] = ['customer', 'provider'];

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'homewell-api' });
});

// ---------------- AUTH ENDPOINTS ----------------

apiRouter.post('/auth/register', (req, res) => {
  const { name, email, phone, area, password, role, categorySlug, headline, hourlyRate } =
    req.body ?? {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (min 2 characters).' });
  }
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Account role must be either "customer" or "provider".' });
  }
  if (!area || typeof area !== 'string' || !area.trim()) {
    return res.status(400).json({ error: 'Please select your service area.' });
  }

  try {
    const result = registerUser({
      name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 160),
      phone: typeof phone === 'string' && phone.trim() ? phone.trim().slice(0, 40) : '(415) 555-0100',
      area: area.trim().slice(0, 60),
      password,
      role,
      categorySlug: typeof categorySlug === 'string' ? categorySlug : undefined,
      headline: typeof headline === 'string' ? headline.slice(0, 120) : undefined,
      hourlyRate: hourlyRate !== undefined ? Number(hourlyRate) : undefined,
    });
    return res.status(201).json(result);
  } catch (err) {
    return res.status(409).json({
      error: err instanceof Error ? err.message : 'Registration failed.',
    });
  }
});

apiRouter.post('/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  try {
    const result = authenticateUser(email, password);
    return res.json(result);
  } catch (err) {
    return res.status(401).json({
      error: err instanceof Error ? err.message : 'Invalid credentials.',
    });
  }
});

apiRouter.get('/auth/me', authenticate, (req, res) => {
  return res.json({ user: req.user });
});

apiRouter.post('/auth/logout', (_req, res) => {
  return res.json({ ok: true });
});

apiRouter.get('/categories', (_req, res) => {
  res.json({ categories: db.getCategories() });
});

apiRouter.get('/providers', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const area = typeof req.query.area === 'string' ? req.query.area : undefined;
  const query = typeof req.query.query === 'string' ? req.query.query : undefined;
  res.json({ providers: db.getProviders({ category, area, query }) });
});

apiRouter.get('/providers/:id', (req, res) => {
  const provider = db.getProviderById(req.params.id);
  if (!provider) {
    return res.status(404).json({ error: 'Provider not found' });
  }
  const reviews = db.getReviewsByProvider(provider.id);
  return res.json({ provider, reviews });
});

// ---------------- PROVIDER WORKSPACE (PROVIDER ONLY) ----------------

apiRouter.get('/provider/me', authenticate, authorizeRole('provider'), (req, res) => {
  if (!req.user?.providerId) {
    return res.status(404).json({ error: 'Provider profile not linked to this account.' });
  }
  const provider = db.getProviderById(req.user.providerId);
  if (!provider) {
    return res.status(404).json({ error: 'Provider listing not found.' });
  }
  return res.json({ provider });
});

apiRouter.patch('/provider/me', authenticate, authorizeRole('provider'), (req, res) => {
  if (!req.user?.providerId) {
    return res.status(404).json({ error: 'Provider profile not linked to this account.' });
  }
  const { headline, bio, area, hourlyRate, baseVisitFee, skills, availabilitySlots } = req.body ?? {};
  const safeSlots: AvailabilitySlot[] | undefined = Array.isArray(availabilitySlots)
    ? availabilitySlots.filter(
        (s) => s && typeof s.id === 'string' && typeof s.dateISO === 'string' && typeof s.timeWindow === 'string'
      )
    : undefined;

  const updated = db.updateProviderProfile(req.user.providerId, {
    headline: typeof headline === 'string' ? headline.trim().slice(0, 140) : undefined,
    bio: typeof bio === 'string' ? bio.trim().slice(0, 500) : undefined,
    area: typeof area === 'string' && area.trim() ? area.trim().slice(0, 60) : undefined,
    hourlyRate: hourlyRate !== undefined ? Number(hourlyRate) : undefined,
    baseVisitFee: baseVisitFee !== undefined ? Number(baseVisitFee) : undefined,
    skills: Array.isArray(skills) ? skills.map((s) => String(s).trim()).filter(Boolean) : undefined,
    availabilitySlots: safeSlots,
  });
  if (!updated) {
    return res.status(404).json({ error: 'Provider listing not found.' });
  }
  return res.json({ provider: updated });
});

// ---------------- BOOKINGS (STRICT ROLE SEPARATION) ----------------

apiRouter.get('/bookings', authenticate, (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role === 'customer') {
    if (req.query.providerId) {
      return res.status(403).json({ error: 'Customers cannot access provider job queues.' });
    }
    return res.json({ bookings: db.getBookings({ customerEmail: req.user.email }) });
  }
  // Provider sees ONLY bookings assigned to their own providerId
  if (!req.user.providerId) {
    return res.json({ bookings: [] });
  }
  return res.json({ bookings: db.getBookings({ providerId: req.user.providerId }) });
});

apiRouter.post('/bookings', authenticate, authorizeRole('customer'), (req, res) => {
  const {
    customerName,
    customerPhone,
    address,
    area,
    providerId,
    serviceTitle,
    scheduledDate,
    timeSlot,
    urgency,
    notes,
    diagnosisSummary,
  } = req.body ?? {};

  if (!address || typeof address !== 'string' || address.trim().length < 4) {
    return res.status(400).json({ error: 'Please enter a service street address.' });
  }
  if (!providerId || typeof providerId !== 'string') {
    return res.status(400).json({ error: 'Provider selection is required.' });
  }

  const provider = db.getProviderById(providerId);
  if (!provider) {
    return res.status(404).json({ error: 'Selected provider was not found.' });
  }

  const safeUrgency: UrgencyLevel = VALID_URGENCIES.includes(urgency) ? urgency : 'Standard';
  const safeDate =
    typeof scheduledDate === 'string' && scheduledDate.trim() ? scheduledDate.trim() : '2026-12-17';
  const safeTimeSlot =
    typeof timeSlot === 'string' && timeSlot.trim()
      ? timeSlot.trim()
      : '08:00 AM - 10:00 AM';

  // Server-authoritative fair price calculation
  const priceBreakdown = estimateFairPrice({
    categorySlug: provider.categorySlug,
    providerId: provider.id,
    dateISO: safeDate,
    timeSlot: safeTimeSlot,
    urgency: safeUrgency,
  });

  const resolvedName =
    typeof customerName === 'string' && customerName.trim().length >= 2
      ? customerName.trim().slice(0, 120)
      : req.user!.name;

  const newBooking: Booking = {
    id: `bk-${Date.now()}`,
    referenceCode: `HW-${Math.floor(8700 + Math.random() * 1200)}`,
    customerName: resolvedName,
    customerEmail: req.user!.email,
    customerPhone:
      typeof customerPhone === 'string' && customerPhone.trim()
        ? customerPhone.trim().slice(0, 40)
        : req.user!.phone || '(415) 555-0199',
    address: address.trim().slice(0, 200),
    area: typeof area === 'string' && area.trim() ? area.trim() : provider.area,
    providerId: provider.id,
    providerName: provider.name,
    categorySlug: provider.categorySlug,
    categoryName: provider.categoryName,
    serviceTitle:
      typeof serviceTitle === 'string' && serviceTitle.trim()
        ? serviceTitle.trim().slice(0, 120)
        : provider.skills[0] || provider.categoryName,
    scheduledDate: safeDate,
    timeSlot: safeTimeSlot,
    urgency: safeUrgency,
    status: 'Pending',
    totalPrice: priceBreakdown.estimatedTotal,
    priceBreakdown,
    notes: typeof notes === 'string' ? notes.trim().slice(0, 600) : '',
    diagnosisSummary:
      typeof diagnosisSummary === 'string' ? diagnosisSummary.trim().slice(0, 400) : undefined,
    createdAt: new Date().toISOString(),
  };

  const saved = db.createBooking(newBooking);
  return res.status(201).json({ booking: saved });
});

apiRouter.patch('/bookings/:id/status', authenticate, (req, res) => {
  const { status } = req.body ?? {};
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }

  const allBookings = db.getBookings();
  const target = allBookings.find((b) => b.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  if (req.user?.role === 'customer') {
    if (target.customerEmail.toLowerCase() !== req.user.email.toLowerCase()) {
      return res.status(403).json({ error: 'You can only update your own bookings.' });
    }
    if (status !== 'Cancelled' && status !== 'Completed') {
      return res.status(403).json({
        error: 'Customers can only cancel or mark an in-progress booking as completed.',
      });
    }
  } else if (req.user?.role === 'provider') {
    if (target.providerId !== req.user.providerId) {
      return res.status(403).json({ error: 'You can only manage jobs assigned to your profile.' });
    }
  } else {
    return res.status(403).json({ error: 'Unauthorized role.' });
  }

  const updated = db.updateBookingStatus(req.params.id, status);
  return res.json({ booking: updated });
});

apiRouter.post('/reviews', authenticate, authorizeRole('customer'), (req, res) => {
  const { providerId, rating, serviceTitle, comment } = req.body ?? {};
  if (!providerId || !db.getProviderById(providerId)) {
    return res.status(404).json({ error: 'Provider not found.' });
  }
  const numRating = Number(rating);
  if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }
  if (!comment || typeof comment !== 'string' || comment.trim().length < 8) {
    return res.status(400).json({ error: 'Review comment must be at least 8 characters.' });
  }

  const created = db.addReview({
    id: `rev-${Date.now()}`,
    providerId,
    customerName: req.user!.name,
    rating: Math.round(numRating),
    serviceTitle:
      typeof serviceTitle === 'string' && serviceTitle.trim()
        ? serviceTitle.trim().slice(0, 100)
        : 'Home Service Visit',
    comment: comment.trim().slice(0, 800),
    createdAt: new Date().toISOString(),
    verifiedBooking: true,
  });

  return res.status(201).json({ review: created });
});

// ---------------- AI ENDPOINTS ----------------

apiRouter.post('/ai/chat', attachOptionalUser, async (req, res) => {
  if (req.user?.role === 'provider') {
    return res.status(403).json({ error: 'Customer AI booking concierge is restricted to customer accounts.' });
  }
  try {
    const { message, history, area } = req.body ?? {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message text is required.' });
    }
    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (h) =>
              h &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.text === 'string'
          )
          .slice(-10)
      : [];

    const result = await handleConciergeChat({
      message: message.trim().slice(0, 1000),
      history: safeHistory,
      area: typeof area === 'string' ? area : undefined,
    });
    return res.json(result);
  } catch (err) {
    console.error('[/api/ai/chat] Error:', err);
    return res.status(500).json({ error: 'Concierge service is temporarily unavailable.' });
  }
});

apiRouter.post('/ai/diagnose-image', attachOptionalUser, async (req, res) => {
  if (req.user?.role === 'provider') {
    return res.status(403).json({ error: 'Customer issue diagnosis is restricted to customer accounts.' });
  }
  try {
    const { imageBase64, mimeType, note } = req.body ?? {};
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: 'An image file is required for visual diagnosis.' });
    }
    const safeMime =
      typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/jpeg';

    const diagnosis = await diagnoseIssueImage({
      imageBase64,
      mimeType: safeMime,
      note: typeof note === 'string' ? note.slice(0, 400) : '',
    });
    return res.json({ diagnosis });
  } catch (err) {
    console.error('[/api/ai/diagnose-image] Error:', err);
    return res.status(500).json({ error: 'Unable to process diagnostic photo.' });
  }
});

apiRouter.get('/ai/recommend-providers', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : 'all';
  const area = typeof req.query.area === 'string' ? req.query.area : 'all';
  const query = typeof req.query.query === 'string' ? req.query.query : '';
  const sortRaw = typeof req.query.sort === 'string' ? req.query.sort : 'recommended';
  const sort: SortMode =
    sortRaw === 'rating' || sortRaw === 'price' ? sortRaw : 'recommended';

  const providers = recommendProviders({ category, area, query, sort });
  res.json({ providers });
});

apiRouter.post('/ai/recommend-providers', (req, res) => {
  const { category, area, query, sort } = req.body ?? {};
  const safeSort: SortMode = sort === 'rating' || sort === 'price' ? sort : 'recommended';
  const providers = recommendProviders({
    category: typeof category === 'string' ? category : 'all',
    area: typeof area === 'string' ? area : 'all',
    query: typeof query === 'string' ? query : '',
    sort: safeSort,
  });
  res.json({ providers });
});

apiRouter.get('/ai/review-insights/:providerId', async (req, res) => {
  try {
    const insights = await getReviewInsights(req.params.providerId);
    if (!insights) {
      return res.status(404).json({ error: 'Provider not found.' });
    }
    return res.json({ insights });
  } catch (err) {
    console.error('[/api/ai/review-insights] Error:', err);
    return res.status(500).json({ error: 'Unable to analyze provider reviews.' });
  }
});

apiRouter.post('/ai/estimate-price', attachOptionalUser, (req, res) => {
  if (req.user?.role === 'provider') {
    return res.status(403).json({ error: 'Customer booking price estimator is restricted to customer accounts.' });
  }
  const { categorySlug, providerId, dateISO, timeSlot, urgency } = req.body ?? {};
  if (!categorySlug || typeof categorySlug !== 'string') {
    return res.status(400).json({ error: 'categorySlug is required.' });
  }
  const safeUrgency: UrgencyLevel = VALID_URGENCIES.includes(urgency) ? urgency : 'Standard';
  const estimate = estimateFairPrice({
    categorySlug,
    providerId: typeof providerId === 'string' ? providerId : undefined,
    dateISO: typeof dateISO === 'string' ? dateISO : undefined,
    timeSlot: typeof timeSlot === 'string' ? timeSlot : undefined,
    urgency: safeUrgency,
  });
  return res.json({ estimate });
});
