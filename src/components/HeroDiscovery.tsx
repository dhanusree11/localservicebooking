import React from 'react';
import { Camera, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import type { ServiceCategory } from '../types';
import { Button } from './ui/DesignSystem';

const AREAS = ['all', 'Downtown', 'Midtown', 'Westside', 'North Hills', 'Harborview', 'Oakridge'];

interface HeroDiscoveryProps {
  categories: ServiceCategory[];
  selectedCategory: string;
  selectedArea: string;
  searchQuery: string;
  onSelectCategory: (slug: string) => void;
  onSelectArea: (area: string) => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenConcierge: (tab: 'chat' | 'diagnose', prefillText?: string) => void;
}

export function HeroDiscovery({
  categories,
  selectedCategory,
  selectedArea,
  searchQuery,
  onSelectCategory,
  onSelectArea,
  onSearchChange,
  onSearchSubmit,
  onOpenConcierge,
}: HeroDiscoveryProps) {
  const quickCategories = categories.slice(0, 8);

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline + Search + AI Quick-Launch */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-teal-700 mb-3">
                Background-checked specialists across Metro Bay · Upfront fair pricing
              </p>
              <h1
                className="font-display font-bold text-slate-900 tracking-tight leading-[1.12] max-w-2xl"
                style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)', textWrap: 'balance' }}
              >
                Skilled home pros, matched to your exact issue.
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Search verified plumbers, electricians, HVAC technicians, and home cleaners—or
                describe your problem in plain English for instant diagnosis and smart matching.
              </p>
            </div>

            {/* Integrated Search & Location Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit();
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <div className="flex items-center gap-2 px-3 py-2 flex-1 bg-white rounded-lg border border-slate-200 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Try “leaking sink”, “AC not cooling”, or “breaker”..."
                  aria-label="Search local services or providers"
                  className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-slate-200 sm:w-44 focus-within:border-teal-700">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={selectedArea}
                  onChange={(e) => onSelectArea(e.target.value)}
                  aria-label="Filter by neighborhood area"
                  className="w-full text-sm text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                >
                  {AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area === 'all' ? 'All Metro Areas' : area}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit" variant="primary" size="md" className="sm:px-5">
                Find Pros
              </Button>
            </form>

            {/* AI Quick-Launch Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => onOpenConcierge('chat')}
              >
                <Sparkles className="w-4 h-4 text-teal-700" />
                <span>Describe your issue with AI</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => onOpenConcierge('diagnose')}
              >
                <Camera className="w-4 h-4 text-slate-700" />
                <span>Diagnose from a photo</span>
              </Button>

              <button
                type="button"
                onClick={() =>
                  onOpenConcierge(
                    'chat',
                    'My kitchen sink is leaking and my AC is blowing warm air'
                  )
                }
                className="text-xs font-medium text-teal-700 hover:text-teal-800 underline underline-offset-4 cursor-pointer px-1 py-1"
              >
                Try sample: “Kitchen sink leaking & AC warm”
              </button>
            </div>
          </div>

          {/* Right Column: Editorial Hero Image */}
          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[260px] lg:min-h-[360px]">
            <img
              src="/src/assets/images/hero_home_technician_1797445175972.jpg"
              alt="Certified Homewell specialist inspecting a residential smart thermostat"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-5 text-white">
              <div className="flex items-center gap-2 text-xs font-medium text-teal-200">
                <ShieldCheck className="w-4 h-4" />
                <span>90-Day Workmanship Guarantee</span>
              </div>
              <p className="mt-1 text-sm font-medium text-white/95">
                16 home trades · 30+ vetted pros · Transparent off-peak savings
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Services ({categories.length})
            </button>
            {quickCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
