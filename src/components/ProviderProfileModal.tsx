import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type {
  AuthUser,
  Provider,
  RecommendedProvider,
  Review,
  ReviewInsightsResult,
} from '../types';
import { Button, useToast } from './ui/DesignSystem';

interface ProviderProfileModalProps {
  provider: RecommendedProvider | null;
  user: AuthUser | null;
  onClose: () => void;
  onBookProvider: (provider: Provider, slot?: { dateISO: string; timeWindow: string }) => void;
  onRequireLogin: () => void;
}

export function ProviderProfileModal({
  provider,
  user,
  onClose,
  onBookProvider,
  onRequireLogin,
}: ProviderProfileModalProps) {
  const { pushToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [insights, setInsights] = useState<ReviewInsightsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showFlagged, setShowFlagged] = useState(false);

  // Review submission form
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [serviceTitle, setServiceTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!provider) return;
    let active = true;
    setLoading(true);
    setInsights(null);
    setReviewFormOpen(false);
    setServiceTitle(provider.skills[0] || provider.categoryName);

    Promise.all([api.getProviderDetail(provider.id), api.getReviewInsights(provider.id)])
      .then(([detailRes, insightsRes]) => {
        if (!active) return;
        setReviews(detailRes.reviews);
        setInsights(insightsRes.insights);
      })
      .catch((err) => {
        if (!active) return;
        pushToast({
          tone: 'error',
          title: 'Could not load review intelligence',
          description: err instanceof Error ? err.message : 'Please try again.',
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, pushToast]);

  if (!provider) return null;

  const flaggedSet = new Set(insights?.flaggedReviewIds || []);
  const visibleReviews = showFlagged
    ? reviews
    : reviews.filter((r) => !flaggedSet.has(r.id));

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.role !== 'customer') {
      pushToast({
        tone: 'info',
        title: 'Customer sign-in required',
        description: 'Please sign in as a Customer to post a verified review.',
      });
      onClose();
      onRequireLogin();
      return;
    }
    if (comment.trim().length < 8) {
      pushToast({
        tone: 'error',
        title: 'Review too short',
        description: 'Please write at least 8 characters describing your experience.',
      });
      return;
    }
    setSubmittingReview(true);
    try {
      const { review } = await api.createReview({
        providerId: provider.id,
        customerName: user.name,
        rating,
        serviceTitle: serviceTitle.trim() || provider.categoryName,
        comment: comment.trim(),
      });
      setReviews((prev) => [review, ...prev]);
      setComment('');
      setReviewFormOpen(false);
      const { insights: refreshed } = await api.getReviewInsights(provider.id);
      setInsights(refreshed);
      pushToast({
        tone: 'success',
        title: 'Review published',
        description: 'Trust Guard updated the provider review summary.',
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Failed to submit review',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${provider.name} profile`}
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-base shrink-0 ${provider.accentHue}`}
            >
              {provider.initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900 truncate">
                  {provider.name}
                </h2>
                {provider.verified && (
                  <BadgeCheck className="w-4 h-4 text-teal-700 shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-500">
                {provider.categoryName} · {provider.area} · {provider.yearsExperience} years
                experience
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="primary" size="sm" onClick={() => onBookProvider(provider)}>
              Book {provider.name.split(' ')[0]}
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Overview & Verified Credentials */}
          <div>
            <p className="text-sm font-semibold text-slate-900">{provider.headline}</p>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{provider.bio}</p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs text-slate-500">Rating</span>
                <p className="mt-0.5 font-display font-bold text-slate-900 tabular-nums flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>{provider.rating.toFixed(2)}</span>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs text-slate-500">Completion Rate</span>
                <p className="mt-0.5 font-display font-bold text-slate-900 tabular-nums">
                  {Math.round(provider.completionRate * 100)}% ({provider.completedJobs} jobs)
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs text-slate-500">Avg Reply Time</span>
                <p className="mt-0.5 font-display font-bold text-slate-900 tabular-nums">
                  {provider.responseTimeMinutes} mins
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs text-slate-500">Visit + Hourly</span>
                <p className="mt-0.5 font-mono font-semibold text-sm text-slate-900 tabular-nums">
                  ${provider.baseVisitFee} + ${provider.hourlyRate}/hr
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                Background Checked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-700" />
                $2M Liability Insured
              </span>
              <span>Specialties: {provider.skills.join(' · ')}</span>
            </div>
          </div>

          {/* Upcoming Availability Slots (Quick Pick) */}
          <div className="pt-5 border-t border-slate-200">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Next Open Windows
            </h3>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {provider.availabilitySlots.slice(0, 6).map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() =>
                    onBookProvider(provider, {
                      dateISO: slot.dateISO,
                      timeWindow: slot.timeWindow,
                    })
                  }
                  className="text-left p-3 rounded-xl border border-slate-200 hover:border-teal-700 hover:bg-teal-50/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{slot.dayLabel}</span>
                    {!slot.isPeak && slot.discountPercent > 0 && (
                      <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                        Save {slot.discountPercent}%
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                    {slot.timeWindow}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* AI Review Intelligence & Trust Guard Card */}
          <div className="pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                AI Review Summary & Trust Guard
              </h3>
              {insights && (
                <span className="text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-md tabular-nums">
                  Trust Score {insights.trustScore}/100 · {insights.overallSentiment}
                </span>
              )}
            </div>

            {loading || !insights ? (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 animate-pulse space-y-2">
                <div className="h-4 w-2/3 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-5/6 bg-slate-100 rounded" />
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">{insights.summary}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-2">
                      Verified Strengths
                    </h4>
                    <ul className="space-y-1.5">
                      {insights.strengths.map((s, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-2">
                      Watch-Outs
                    </h4>
                    <ul className="space-y-1.5">
                      {insights.watchOuts.map((w, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Spam / Trust Filter Bar */}
                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <ShieldAlert className="w-4 h-4 text-slate-500" />
                    <span>
                      {insights.authenticReviewCount} verified customer reviews
                      {insights.flaggedReviewCount > 0 &&
                        ` · ${insights.flaggedReviewCount} suspicious/spam entry filtered`}
                    </span>
                  </div>
                  {insights.flaggedReviewCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowFlagged((v) => !v)}
                      className="text-xs font-medium text-teal-700 hover:text-teal-800 underline underline-offset-4 cursor-pointer"
                    >
                      {showFlagged ? 'Hide filtered spam' : 'Inspect filtered reviews'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Individual Reviews + Add Review */}
          <div className="pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Customer Reviews ({visibleReviews.length})
              </h3>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setReviewFormOpen((v) => !v)}
              >
                {reviewFormOpen ? 'Cancel' : 'Write a Review'}
              </Button>
            </div>

            {reviewFormOpen && (
              <form
                onSubmit={handleReviewSubmit}
                className="mb-5 p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Rating
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                    >
                      <option value={5}>5 Stars — Excellent</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Satisfactory</option>
                      <option value={2}>2 Stars — Needs Improvement</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Service Performed
                    </label>
                    <input
                      type="text"
                      value={serviceTitle}
                      onChange={(e) => setServiceTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                      placeholder="e.g., Kitchen sink leak repair"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Your Experience
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share punctuality, workmanship, and pricing accuracy..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" size="sm" loading={submittingReview}>
                    Submit Review
                  </Button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {visibleReviews.map((r) => {
                const flaggedReason = insights?.flaggedReasons.find(
                  (f) => f.reviewId === r.id
                );
                return (
                  <div
                    key={r.id}
                    className={`p-3.5 rounded-xl border ${
                      flaggedReason
                        ? 'border-red-200 bg-red-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-900">{r.customerName}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-500">{r.serviceTitle}</span>
                        {r.verifiedBooking && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="text-teal-700 font-medium">Verified Job</span>
                          </>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {r.rating}.0
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">{r.comment}</p>
                    {flaggedReason && (
                      <p className="mt-2 text-xs font-medium text-red-700 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>Trust Guard Filtered: {flaggedReason.reason}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
