import React from 'react';
import { BadgeCheck, Sparkles, Star } from 'lucide-react';
import type { RecommendedProvider } from '../types';
import { Button } from './ui/DesignSystem';

interface ProviderCardProps {
  provider: RecommendedProvider;
  onViewProfile: (provider: RecommendedProvider) => void;
  onBookNow: (provider: RecommendedProvider) => void;
}

export function ProviderCard({ provider, onViewProfile, onBookNow }: ProviderCardProps) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        {/* Top Header Row: Avatar + Name + AI Match Pill */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${provider.accentHue}`}
            >
              {provider.initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-semibold text-slate-900 truncate">
                  {provider.name}
                </h3>
                {provider.verified && (
                  <BadgeCheck
                    aria-label="Verified Specialist"
                    className="w-4 h-4 text-teal-700 shrink-0"
                  />
                )}
              </div>
              {/* Unboxed metadata with middot separators */}
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span>{provider.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{provider.area}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{provider.yearsExperience} yrs exp</span>
              </div>
            </div>
          </div>

          {/* Subtle AI Match Indicator */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums">
            <Sparkles className="w-3 h-3 text-teal-700" />
            <span>{provider.matchScore}% AI Match</span>
          </span>
        </div>

        {/* Headline & One-Line Match Reason */}
        <p className="mt-3.5 text-sm font-medium text-slate-800">{provider.headline}</p>
        <p className="mt-1 text-xs text-teal-700 font-medium">{provider.matchReason}</p>

        {/* Rating & Reliability Metrics */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
            <span className="font-semibold text-slate-900">{provider.rating.toFixed(2)}</span>
            <span className="text-slate-500">({provider.reviewCount} reviews)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span>{Math.round(provider.completionRate * 100)}% completion</span>
            <span aria-hidden="true">·</span>
            <span>{provider.responseTimeMinutes}m reply</span>
          </div>
        </div>
      </div>

      {/* Transparent Pricing & CTAs */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <span className="block text-[11px] text-slate-500">Starting visit + rate</span>
          <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
            ${provider.baseVisitFee} visit · ${provider.hourlyRate}/hr
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={() => onViewProfile(provider)}>
            View Profile
          </Button>
          <Button variant="primary" size="sm" onClick={() => onBookNow(provider)}>
            Book Now
          </Button>
        </div>
      </div>
    </article>
  );
}
