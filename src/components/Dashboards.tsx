import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Save,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import type { AuthUser, AvailabilitySlot, Booking, BookingStatus, Provider } from '../types';
import { Button, StatusBadge, TableSkeleton, useToast } from './ui/DesignSystem';

const TIMELINE_STEPS: BookingStatus[] = ['Pending', 'Confirmed', 'In Progress', 'Completed'];

function BookingTimeline({ status }: { status: BookingStatus }) {
  if (status === 'Cancelled') {
    return <span className="text-xs text-slate-500">Booking cancelled</span>;
  }
  const activeIdx = TIMELINE_STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {TIMELINE_STEPS.map((step, idx) => {
        const reached = idx <= activeIdx;
        return (
          <React.Fragment key={step}>
            <span
              className={`text-[11px] font-medium ${
                reached ? 'text-teal-800 font-semibold' : 'text-slate-400'
              }`}
            >
              {step}
            </span>
            {idx < TIMELINE_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`text-xs ${reached ? 'text-teal-600' : 'text-slate-300'}`}
              >
                →
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

interface HomeownerBookingsViewProps {
  user: AuthUser;
  bookings: Booking[];
  loading: boolean;
  onUpdateStatus: (id: string, status: BookingStatus) => Promise<void>;
  onExploreServices: () => void;
}

export function HomeownerBookingsView({
  user,
  bookings,
  loading,
  onUpdateStatus,
  onExploreServices,
}: HomeownerBookingsViewProps) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const myBookings = useMemo(() => {
    const owned = bookings.filter(
      (b) => b.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    if (filter === 'upcoming') {
      return owned.filter(
        (b) => b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'In Progress'
      );
    }
    if (filter === 'completed') {
      return owned.filter((b) => b.status === 'Completed' || b.status === 'Cancelled');
    }
    return owned;
  }, [bookings, filter, user.email]);

  const handleAction = async (id: string, status: BookingStatus) => {
    setBusyId(id);
    try {
      await onUpdateStatus(id, status);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as {user.name} ({user.email}) · Track live dispatch status and service receipts
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['all', 'upcoming', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : myBookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No bookings in this view yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Book a verified local specialist or describe your household issue to the AI Concierge.
          </p>
          <Button variant="primary" size="md" onClick={onExploreServices}>
            Explore Services
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {myBookings.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {b.referenceCode}
                  </span>
                  <StatusBadge status={b.status} />
                  <span className="text-xs text-slate-500">
                    {b.categoryName} · {b.urgency}
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-slate-900">
                  {b.serviceTitle} — with {b.providerName}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {b.scheduledDate} · {b.timeSlot}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {b.address} ({b.area})
                  </span>
                </div>

                {b.diagnosisSummary && (
                  <p className="text-xs text-teal-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>AI Diagnosis: {b.diagnosisSummary}</span>
                  </p>
                )}

                <BookingTimeline status={b.status} />
              </div>

              <div className="flex sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                <div className="lg:text-right">
                  <span className="text-xs text-slate-500 block">Estimated Total</span>
                  <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    ${b.totalPrice}
                  </span>
                  {b.priceBreakdown.offPeakDiscount > 0 && (
                    <span className="block text-[11px] text-emerald-700 font-medium tabular-nums">
                      Saved ${b.priceBreakdown.offPeakDiscount} off-peak
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {(b.status === 'Pending' || b.status === 'Confirmed') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      loading={busyId === b.id}
                      onClick={() => handleAction(b.id, 'Cancelled')}
                    >
                      Cancel
                    </Button>
                  )}
                  {b.status === 'In Progress' && (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={busyId === b.id}
                      onClick={() => handleAction(b.id, 'Completed')}
                    >
                      Mark Completed
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface ProviderHubViewProps {
  user: AuthUser;
  bookings: Booking[];
  loading: boolean;
  onUpdateStatus: (id: string, status: BookingStatus) => Promise<void>;
}

const STANDARD_SLOTS: Array<{ dayLabel: string; dateISO: string; timeWindow: string; isPeak: boolean; discountPercent: number }> = [
  { dayLabel: 'Tomorrow', dateISO: '2026-12-17', timeWindow: '08:00 AM - 10:00 AM', isPeak: false, discountPercent: 15 },
  { dayLabel: 'Tomorrow', dateISO: '2026-12-17', timeWindow: '10:30 AM - 12:30 PM', isPeak: true, discountPercent: 0 },
  { dayLabel: 'Tomorrow', dateISO: '2026-12-17', timeWindow: '01:30 PM - 03:30 PM', isPeak: false, discountPercent: 12 },
  { dayLabel: 'Fri, Dec 18', dateISO: '2026-12-18', timeWindow: '08:00 AM - 10:00 AM', isPeak: false, discountPercent: 15 },
  { dayLabel: 'Fri, Dec 18', dateISO: '2026-12-18', timeWindow: '10:30 AM - 12:30 PM', isPeak: true, discountPercent: 0 },
  { dayLabel: 'Sat, Dec 19', dateISO: '2026-12-19', timeWindow: '01:30 PM - 03:30 PM', isPeak: false, discountPercent: 12 },
];

export function ProviderHubView({
  user,
  bookings,
  loading,
  onUpdateStatus,
}: ProviderHubViewProps) {
  const { pushToast } = useToast();
  const [providerProfile, setProviderProfile] = useState<Provider | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [area, setArea] = useState(user.area || 'Downtown');
  const [hourlyRate, setHourlyRate] = useState(80);
  const [baseVisitFee, setBaseVisitFee] = useState(49);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);

  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingProfile(true);
    api
      .getMyProviderProfile()
      .then((res) => {
        if (!active) return;
        setProviderProfile(res.provider);
        setHeadline(res.provider.headline);
        setBio(res.provider.bio);
        setArea(res.provider.area);
        setHourlyRate(res.provider.hourlyRate);
        setBaseVisitFee(res.provider.baseVisitFee);
        setSlots(res.provider.availabilitySlots);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  const providerBookings = useMemo(
    () => bookings.filter((b) => b.providerId === user.providerId),
    [bookings, user.providerId]
  );

  const stats = useMemo(() => {
    const pending = providerBookings.filter((b) => b.status === 'Pending').length;
    const active = providerBookings.filter(
      (b) => b.status === 'Confirmed' || b.status === 'In Progress'
    ).length;
    const completed = providerBookings.filter((b) => b.status === 'Completed');
    const revenue = completed.reduce((sum, b) => sum + b.totalPrice, 0);
    return { pending, active, completedCount: completed.length, revenue };
  }, [providerBookings]);

  const handleStatus = async (id: string, nextStatus: BookingStatus) => {
    setBusyId(id);
    try {
      await onUpdateStatus(id, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const toggleSlot = (candidate: (typeof STANDARD_SLOTS)[number]) => {
    const exists = slots.some(
      (s) => s.dateISO === candidate.dateISO && s.timeWindow === candidate.timeWindow
    );
    if (exists) {
      setSlots((prev) =>
        prev.filter(
          (s) => !(s.dateISO === candidate.dateISO && s.timeWindow === candidate.timeWindow)
        )
      );
    } else {
      setSlots((prev) => [
        ...prev,
        {
          id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          ...candidate,
        },
      ]);
    }
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateMyProviderProfile({
        headline,
        bio,
        area,
        hourlyRate,
        baseVisitFee,
        availabilitySlots: slots,
      });
      setProviderProfile(res.provider);
      pushToast({
        tone: 'success',
        title: 'Service listing updated',
        description: 'Your profile rates and availability windows are live.',
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Could not update listing',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Service Provider Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as {user.name} ·{' '}
            {providerProfile ? `${providerProfile.categoryName} · ${providerProfile.area}` : user.area}
          </p>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Incoming Requests</span>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Confirmed / In Progress</span>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.active}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Completed Jobs</span>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.completedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Completed Earnings</span>
          <p className="mt-1 font-mono text-2xl font-bold text-teal-800 tabular-nums">
            ${stats.revenue}
          </p>
        </div>
      </div>

      {/* Incoming Customer Booking Queue */}
      <div
        id="provider-queue-section"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Incoming Customer Requests &amp; Job Queue
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {providerBookings.length} total records
          </span>
        </div>

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={3} />
          </div>
        ) : providerBookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No customer booking requests assigned to your service listing yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {providerBookings.map((b) => (
              <div
                key={b.id}
                className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {b.referenceCode}
                    </span>
                    <StatusBadge status={b.status} />
                    <span className="text-xs font-medium text-slate-700">{b.serviceTitle}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Customer: <span className="font-medium text-slate-900">{b.customerName}</span>{' '}
                    · {b.address} ({b.area}) ·{' '}
                    <span className="font-mono tabular-nums">
                      {b.scheduledDate} {b.timeSlot}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    ${b.totalPrice}
                  </span>
                  {b.status === 'Pending' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        loading={busyId === b.id}
                        onClick={() => handleStatus(b.id, 'Cancelled')}
                      >
                        Decline
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        loading={busyId === b.id}
                        onClick={() => handleStatus(b.id, 'Confirmed')}
                      >
                        Accept Job
                      </Button>
                    </>
                  )}
                  {b.status === 'Confirmed' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={busyId === b.id}
                      onClick={() => handleStatus(b.id, 'In Progress')}
                    >
                      Start Work
                    </Button>
                  )}
                  {b.status === 'In Progress' && (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={busyId === b.id}
                      onClick={() => handleStatus(b.id, 'Completed')}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete</span>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Service Profile & Availability Management */}
      <div
        id="provider-listing-section"
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              My Service Listing &amp; Availability
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update your public marketplace rate, service summary, and open booking windows.
            </p>
          </div>
        </div>

        {loadingProfile ? (
          <TableSkeleton rows={2} />
        ) : (
          <form onSubmit={handleSaveListing} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Listing Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Primary Area
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {['Downtown', 'Midtown', 'Westside', 'North Hills', 'Harborview', 'Oakridge'].map(
                    (a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Visit / Diagnostic Fee ($ USD)
                </label>
                <input
                  type="number"
                  min={20}
                  max={300}
                  value={baseVisitFee}
                  onChange={(e) => setBaseVisitFee(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hourly Labor Rate ($ USD)
                </label>
                <input
                  type="number"
                  min={25}
                  max={500}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Professional Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Open Availability Slots
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {STANDARD_SLOTS.map((cand) => {
                  const active = slots.some(
                    (s) => s.dateISO === cand.dateISO && s.timeWindow === cand.timeWindow
                  );
                  return (
                    <button
                      key={`${cand.dateISO}-${cand.timeWindow}`}
                      type="button"
                      onClick={() => toggleSlot(cand)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-teal-700 bg-teal-50/50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span>{cand.dayLabel}</span>
                        <span>{active ? 'Open' : 'Unavailable'}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{cand.timeWindow}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="md" loading={savingProfile}>
                <Save className="w-4 h-4" />
                <span>Save Listing &amp; Availability</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
