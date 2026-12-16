import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { Booking, BookingStatus, Provider } from '../types';
import { Button, StatusBadge, TableSkeleton } from './ui/DesignSystem';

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
  bookings: Booking[];
  loading: boolean;
  onUpdateStatus: (id: string, status: BookingStatus) => Promise<void>;
  onExploreServices: () => void;
}

export function HomeownerBookingsView({
  bookings,
  loading,
  onUpdateStatus,
  onExploreServices,
}: HomeownerBookingsViewProps) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const myBookings = useMemo(() => {
    const alexOnly = bookings.filter(
      (b) => b.customerEmail.toLowerCase() === 'alex.rivera@example.com'
    );
    if (filter === 'upcoming') {
      return alexOnly.filter(
        (b) => b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'In Progress'
      );
    }
    if (filter === 'completed') {
      return alexOnly.filter((b) => b.status === 'Completed' || b.status === 'Cancelled');
    }
    return alexOnly;
  }, [bookings, filter]);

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
            Signed in as Alex Rivera · Track live dispatch status and service receipts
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
  providers: Provider[];
  bookings: Booking[];
  onUpdateStatus: (id: string, status: BookingStatus) => Promise<void>;
}

export function ProviderHubView({
  providers,
  bookings,
  onUpdateStatus,
}: ProviderHubViewProps) {
  const [selectedProviderId, setSelectedProviderId] = useState<string>(
    providers[0]?.id || 'pro-1'
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const activeProvider =
    providers.find((p) => p.id === selectedProviderId) || providers[0];

  const providerBookings = useMemo(
    () => bookings.filter((b) => b.providerId === selectedProviderId),
    [bookings, selectedProviderId]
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

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Provider Operations Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage incoming service requests, active dispatch status, and earnings
          </p>
        </div>

        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
          <select
            value={selectedProviderId}
            onChange={(e) => setSelectedProviderId(e.target.value)}
            aria-label="Switch active provider account"
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.categoryName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Pending Requests</span>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Confirmed / Active</span>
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
          <span className="text-xs text-slate-500">Tracked Payouts</span>
          <p className="mt-1 font-mono text-2xl font-bold text-teal-800 tabular-nums">
            ${stats.revenue}
          </p>
        </div>
      </div>

      {/* Provider Queue Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Job Queue for {activeProvider?.name}
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {providerBookings.length} total records
          </span>
        </div>

        {providerBookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No bookings assigned to this provider yet.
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
                    <Button
                      variant="primary"
                      size="sm"
                      loading={busyId === b.id}
                      onClick={() => handleStatus(b.id, 'Confirmed')}
                    >
                      Confirm Job
                    </Button>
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
    </section>
  );
}
