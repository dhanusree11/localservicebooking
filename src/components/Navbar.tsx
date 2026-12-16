import React, { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { Button } from './ui/DesignSystem';

export type ActiveView = 'marketplace' | 'bookings' | 'provider-hub';

interface NavbarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
  onOpenConcierge: (tab?: 'chat' | 'diagnose') => void;
  bookingCount: number;
}

export function Navbar({
  activeView,
  onNavigate,
  onOpenConcierge,
  bookingCount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (view: ActiveView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('marketplace')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
        >
          Homewell
        </button>

        {/* Zone 2: 4 single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleLink('marketplace', 'services-section')}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'marketplace'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Explore Services
          </button>
          <button
            type="button"
            onClick={() => handleLink('marketplace', 'providers-section')}
            className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-slate-900 transition-colors cursor-pointer"
          >
            Verified Pros
          </button>
          <button
            type="button"
            onClick={() => handleLink('bookings')}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'bookings'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            My Bookings ({bookingCount})
          </button>
          <button
            type="button"
            onClick={() => handleLink('provider-hub')}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'provider-hub'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Provider Hub
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="md"
            onClick={() => onOpenConcierge('chat')}
            className="hidden sm:inline-flex"
          >
            <Sparkles className="w-4 h-4" />
            <span>Describe Issue with AI</span>
          </Button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleLink('marketplace', 'services-section')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            Explore Services
          </button>
          <button
            type="button"
            onClick={() => handleLink('marketplace', 'providers-section')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            Verified Pros
          </button>
          <button
            type="button"
            onClick={() => handleLink('bookings')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            My Bookings ({bookingCount})
          </button>
          <button
            type="button"
            onClick={() => handleLink('provider-hub')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            Provider Hub
          </button>
          <div className="pt-2">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => {
                setMobileOpen(false);
                onOpenConcierge('chat');
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Describe Issue with AI</span>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
