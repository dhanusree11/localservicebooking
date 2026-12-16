import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Sparkles,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type {
  AuthUser,
  Booking,
  PriceBreakdown,
  Provider,
  ServiceCategory,
  UrgencyLevel,
  VisualDiagnosisResult,
} from '../types';
import { Button, SeverityBadge, useToast } from './ui/DesignSystem';

export interface BookingDraft {
  provider: Provider;
  serviceTitle?: string;
  area?: string;
  scheduledDate?: string;
  timeSlot?: string;
  urgency?: UrgencyLevel;
  notes?: string;
  diagnosisSummary?: string;
}

interface BookingModalProps {
  draft: BookingDraft | null;
  user: AuthUser | null;
  categories: ServiceCategory[];
  onClose: () => void;
  onBookingCreated: (booking: Booking) => void;
}

const TIME_SLOTS = [
  { value: '08:00 AM - 10:00 AM', label: '08:00 AM - 10:00 AM (Off-Peak 15% Off)' },
  { value: '10:30 AM - 12:30 PM', label: '10:30 AM - 12:30 PM (Peak)' },
  { value: '01:30 PM - 03:30 PM', label: '01:30 PM - 03:30 PM (Off-Peak 12% Off)' },
  { value: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM (Peak)' },
];

export function BookingModal({
  draft,
  user,
  categories,
  onClose,
  onBookingCreated,
}: BookingModalProps) {
  const { pushToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState(user?.area || 'Downtown');
  const [serviceTitle, setServiceTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-17');
  const [timeSlot, setTimeSlot] = useState('10:30 AM - 12:30 PM');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Standard');
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState<VisualDiagnosisResult | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);

  const [estimate, setEstimate] = useState<PriceBreakdown | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!draft) return;
    setConfirmedBooking(null);
    setValidationError(null);
    setDiagnosis(null);
    if (user) {
      setCustomerName(user.name);
      setCustomerEmail(user.email);
      setCustomerPhone(user.phone || '');
    }
    setArea(draft.area || user?.area || draft.provider.area);
    const cat = categories.find((c) => c.slug === draft.provider.categorySlug);
    setServiceTitle(
      draft.serviceTitle || cat?.popularTasks[0] || draft.provider.skills[0] || draft.provider.categoryName
    );
    setScheduledDate(draft.scheduledDate || '2026-12-17');
    setTimeSlot(draft.timeSlot || '10:30 AM - 12:30 PM');
    setUrgency(draft.urgency || 'Standard');
    setNotes(draft.notes || '');
  }, [draft, categories, user]);

  useEffect(() => {
    if (!draft) return;
    let active = true;
    setEstimating(true);
    api
      .estimatePrice({
        categorySlug: draft.provider.categorySlug,
        providerId: draft.provider.id,
        dateISO: scheduledDate,
        timeSlot,
        urgency,
      })
      .then((res) => {
        if (active) setEstimate(res.estimate);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setEstimating(false);
      });
    return () => {
      active = false;
    };
  }, [draft, scheduledDate, timeSlot, urgency]);

  if (!draft) return null;

  const { provider } = draft;
  const activeCategory = categories.find((c) => c.slug === provider.categorySlug);

  const handlePhotoFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      pushToast({ tone: 'error', title: 'Please upload an image file (JPG, PNG, WebP).' });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = typeof reader.result === 'string' ? reader.result : '';
      setDiagnosing(true);
      try {
        const res = await api.diagnoseImage({
          imageBase64: base64,
          mimeType: file.type,
          note: notes || serviceTitle,
        });
        setDiagnosis(res.diagnosis);
        setServiceTitle(res.diagnosis.recommendedTask);
        if (res.diagnosis.severity === 'Emergency') setUrgency('Emergency');
        else if (res.diagnosis.severity === 'High') setUrgency('Priority');
        pushToast({
          tone: 'success',
          title: 'Visual diagnosis complete',
          description: `${res.diagnosis.detectedIssue} (${res.diagnosis.severity} severity)`,
        });
      } catch (err) {
        pushToast({
          tone: 'error',
          title: 'Photo diagnosis failed',
          description: err instanceof Error ? err.message : 'Please try again.',
        });
      } finally {
        setDiagnosing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (customerName.trim().length < 2) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!customerEmail.includes('@')) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (address.trim().length < 5) {
      setValidationError('Please enter a complete service address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createBooking({
        customerName,
        customerEmail,
        customerPhone,
        address,
        area,
        providerId: provider.id,
        serviceTitle,
        scheduledDate,
        timeSlot,
        urgency,
        notes,
        diagnosisSummary: diagnosis
          ? `${diagnosis.detectedIssue} (${diagnosis.severity})`
          : draft.diagnosisSummary,
      });
      setConfirmedBooking(res.booking);
      onBookingCreated(res.booking);
      pushToast({
        tone: 'success',
        title: `Booking ${res.booking.referenceCode} confirmed`,
        description: `${provider.name} scheduled for ${res.booking.scheduledDate} (${res.booking.timeSlot}).`,
      });
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Schedule Homewell Service"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {confirmedBooking ? 'Booking Request Received' : `Book ${provider.name}`}
            </h2>
            <p className="text-xs text-slate-500">
              {provider.categoryName} · {provider.area} · Upfront Fair Price Estimator
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-8 text-center max-w-lg mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto border border-teal-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-teal-700 uppercase tracking-wider">
                Reference {confirmedBooking.referenceCode}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">
                Your specialist request is queued
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {confirmedBooking.providerName} typically confirms within{' '}
                {provider.responseTimeMinutes} minutes. Track status live in My Bookings.
              </p>
            </div>

            <div className="text-left p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Service</span>
                <span className="font-medium text-slate-900">{confirmedBooking.serviceTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Window</span>
                <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                  {confirmedBooking.scheduledDate} · {confirmedBooking.timeSlot}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Address</span>
                <span className="font-medium text-slate-900">{confirmedBooking.address}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-semibold">
                <span className="text-slate-900">Estimated Total</span>
                <span className="font-mono text-teal-800 tabular-nums">
                  ${confirmedBooking.totalPrice}
                </span>
              </div>
            </div>

            <Button variant="primary" size="lg" onClick={onClose} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Form Column */}
            <div className="lg:col-span-7 space-y-4">
              {validationError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                  {validationError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Service Task
                </label>
                <select
                  value={serviceTitle}
                  onChange={(e) => setServiceTitle(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {(activeCategory?.popularTasks || [provider.categoryName]).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                  {!activeCategory?.popularTasks.includes(serviceTitle) && serviceTitle && (
                    <option value={serviceTitle}>{serviceTitle}</option>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Urgency Level
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  >
                    <option value="Standard">Standard ($0 surcharge)</option>
                    <option value="Priority">Priority Same-Day (+$20)</option>
                    <option value="Emergency">Emergency Dispatch (+$45)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Arrival Time Window
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.value} value={slot.value}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Integrated Photo Diagnosis Dropzone inside Booking Flow */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handlePhotoFile(f);
                }}
                className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        Optional: Attach issue photo for AI Visual Diagnosis
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Drag & drop a photo so {provider.name.split(' ')[0]} arrives with exact parts
                      </p>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePhotoFile(f);
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={diagnosing}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                  </Button>
                </div>

                {diagnosis && (
                  <div className="mt-3 p-3 rounded-lg bg-white border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {diagnosis.detectedIssue}
                      </span>
                      <SeverityBadge severity={diagnosis.severity} />
                    </div>
                    <p className="text-xs text-slate-600">{diagnosis.summary}</p>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                      Est. {diagnosis.estimatedTime} · ${diagnosis.estimatedPriceRange[0]}–$
                      {diagnosis.estimatedPriceRange[1]}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email for Receipt
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Issue Details & Access Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe symptoms, gate codes, or parking notes..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            {/* Right Fair Price Breakdown Column */}
            <div className="lg:col-span-5">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 sticky top-20">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Fair Price Breakdown
                  </h3>
                  {estimate && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      {estimate.demandLabel}
                    </span>
                  )}
                </div>

                {estimating || !estimate ? (
                  <div className="space-y-2 animate-pulse py-4">
                    <div className="h-3 w-full bg-slate-200 rounded" />
                    <div className="h-3 w-4/5 bg-slate-200 rounded" />
                    <div className="h-3 w-3/5 bg-slate-200 rounded" />
                  </div>
                ) : (
                  <>
                    <div className="space-y-2.5 text-sm tabular-nums">
                      <div className="flex justify-between text-slate-600">
                        <span>Base Labor (1st hour)</span>
                        <span className="font-mono text-slate-900">${estimate.baseServiceFee}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Diagnostic Visit Fee</span>
                        <span className="font-mono text-slate-900">${estimate.visitDiagnosticFee}</span>
                      </div>
                      {estimate.demandAdjustment > 0 && (
                        <div className="flex justify-between text-amber-800">
                          <span>Peak Demand Adjustment</span>
                          <span className="font-mono">+${estimate.demandAdjustment}</span>
                        </div>
                      )}
                      {estimate.urgencySurcharge > 0 && (
                        <div className="flex justify-between text-amber-800">
                          <span>{urgency} Dispatch Surcharge</span>
                          <span className="font-mono">+${estimate.urgencySurcharge}</span>
                        </div>
                      )}
                      {estimate.offPeakDiscount > 0 && (
                        <div className="flex justify-between text-emerald-700 font-medium">
                          <span>Off-Peak Window Discount</span>
                          <span className="font-mono">-${estimate.offPeakDiscount}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-600">
                        <span>90-Day Guarantee & Protection</span>
                        <span className="font-mono text-slate-900">
                          ${estimate.platformProtectionFee}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                        <div>
                          <span className="font-display font-bold text-slate-900">
                            Estimated Total
                          </span>
                          <p className="text-[11px] text-slate-500">
                            Typical range ${estimate.estimatedRange[0]}–${estimate.estimatedRange[1]}
                          </p>
                        </div>
                        <span className="font-mono text-xl font-bold text-teal-800">
                          ${estimate.estimatedTotal}
                        </span>
                      </div>
                    </div>

                    {/* Off-Peak Savings Callout */}
                    {estimate.isOffPeak && estimate.savingsNote ? (
                      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                        <Tag className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{estimate.savingsNote}</span>
                      </div>
                    ) : (
                      estimate.offPeakAlternatives.length > 0 && (
                        <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                            <span>Save money with an off-peak slot</span>
                          </div>
                          <div className="space-y-1.5">
                            {estimate.offPeakAlternatives.map((alt) => (
                              <button
                                key={alt.timeWindow}
                                type="button"
                                onClick={() => setTimeSlot(alt.timeWindow)}
                                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-teal-50/70 hover:bg-teal-100/70 border border-teal-200 text-xs transition-colors cursor-pointer"
                              >
                                <span className="flex items-center gap-1.5 font-medium text-slate-800">
                                  <Clock className="w-3.5 h-3.5 text-teal-700" />
                                  {alt.timeWindow}
                                </span>
                                <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                                  Save ${alt.savingsAmount}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="w-full"
                >
                  Confirm Booking Request
                </Button>
                <p className="text-[11px] text-center text-slate-500">
                  No upfront charge until {provider.name.split(' ')[0]} confirms and completes the
                  diagnostic.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
