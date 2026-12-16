import React, { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Columns,
  Cpu,
  Flame,
  Hammer,
  KeyRound,
  Paintbrush,
  Ruler,
  ShieldCheck,
  Sparkles,
  Trees,
  Umbrella,
  Wifi,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import type { ServiceCategory } from '../types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Wrench,
  Zap,
  Wind,
  Sparkles,
  Cpu,
  Hammer,
  Paintbrush,
  ShieldCheck,
  Wifi,
  Flame,
  Umbrella,
  Ruler,
  KeyRound,
  Columns,
  Trees,
  Activity,
};

interface ServiceCatalogProps {
  categories: ServiceCategory[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

export function ServiceCatalog({
  categories,
  selectedCategory,
  onSelectCategory,
}: ServiceCatalogProps) {
  const [showAllTrades, setShowAllTrades] = useState(false);

  const featured = categories.filter((c) => Boolean(c.imageUrl)).slice(0, 4);
  const additional = categories.filter((c) => !c.imageUrl);
  const visibleAdditional = showAllTrades ? additional : additional.slice(0, 6);

  return (
    <section id="services-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Popular Home Services
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select any trade to view AI-matched specialists, transparent visit fees, and open windows.
          </p>
        </div>
        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 underline underline-offset-4 self-start sm:self-auto cursor-pointer"
          >
            Clear category filter
          </button>
        )}
      </div>

      {/* 4 Featured Photographic Service Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {featured.map((cat) => {
          const isActive = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? 'all' : cat.slug)}
              className={`group text-left bg-white rounded-xl overflow-hidden border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isActive ? 'border-teal-700 ring-2 ring-teal-700/15' : 'border-slate-200'
              }`}
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Wrench className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {cat.name}
                  </h3>
                  <span className="font-mono text-xs font-medium text-slate-700 tabular-nums">
                    From ${cat.basePrice}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{cat.tagline}</p>
                <div className="mt-3 text-xs text-slate-500 flex items-center gap-1.5 tabular-nums">
                  <span>~{cat.avgDurationMinutes} mins</span>
                  <span aria-hidden="true">·</span>
                  <span>{cat.demandLevel} demand</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Additional Trades Grid */}
      <div className="mt-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {visibleAdditional.map((cat) => {
            const Icon = ICON_MAP[cat.iconName] || Wrench;
            const isActive = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isActive ? 'all' : cat.slug)}
                className={`text-left p-3.5 rounded-xl border bg-white transition-all duration-150 hover:border-slate-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  isActive ? 'border-teal-700 ring-2 ring-teal-700/15 bg-teal-50/30' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    ${cat.basePrice}+
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-slate-900 truncate">{cat.name}</p>
                <p className="mt-0.5 text-xs text-slate-500 truncate">{cat.popularTasks[0]}</p>
              </button>
            );
          })}
        </div>

        {additional.length > 6 && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllTrades((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span>
                {showAllTrades
                  ? 'Show fewer trades'
                  : `View all ${categories.length} service categories`}
              </span>
              {showAllTrades ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
