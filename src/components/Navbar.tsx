import React, { useState } from 'react';
import { LogOut, Menu, Sparkles, X } from 'lucide-react';
import type { AuthUser } from '../types';
import { Button } from './ui/DesignSystem';

export type ActiveRoute = '/' | '/bookings' | '/provider' | '/login' | '/register';

interface NavbarProps {
  currentRoute: ActiveRoute;
  user: AuthUser | null;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
  onOpenConcierge: (tab?: 'chat' | 'diagnose') => void;
  onLogout: () => void;
  bookingCount: number;
}

export function Navbar({
  currentRoute,
  user,
  onNavigate,
  onOpenConcierge,
  onLogout,
  bookingCount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (route: ActiveRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  const isProvider = user?.role === 'provider';
  const isCustomer = user?.role === 'customer';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleLink(isProvider ? '/provider' : '/')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
        >
          Homewell
        </button>

        {/* Zone 2: Role-specific single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {!isProvider && (
            <>
              <button
                type="button"
                onClick={() => handleLink('/', 'services-section')}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  currentRoute === '/'
                    ? 'border-teal-700 text-slate-900'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Explore Services
              </button>
              <button
                type="button"
                onClick={() => handleLink('/', 'providers-section')}
                className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-slate-900 transition-colors cursor-pointer"
              >
                Verified Pros
              </button>
            </>
          )}

          {isCustomer && (
            <button
              type="button"
              onClick={() => handleLink('/bookings')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                currentRoute === '/bookings'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              My Bookings ({bookingCount})
            </button>
          )}

          {isProvider && (
            <>
              <button
                type="button"
                onClick={() => handleLink('/provider', 'provider-queue-section')}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  currentRoute === '/provider'
                    ? 'border-teal-700 text-slate-900'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Provider Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleLink('/provider', 'provider-listing-section')}
                className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-slate-900 transition-colors cursor-pointer"
              >
                My Listing &amp; Availability
              </button>
            </>
          )}

          {!user && (
            <>
              <button
                type="button"
                onClick={() => handleLink('/login')}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  currentRoute === '/login'
                    ? 'border-teal-700 text-slate-900'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleLink('/register')}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  currentRoute === '/register'
                    ? 'border-teal-700 text-slate-900'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Register
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Primary Action / Auth State */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isProvider && (
            <Button
              variant="primary"
              size="md"
              onClick={() => onOpenConcierge('chat')}
              className="hidden sm:inline-flex"
            >
              <Sparkles className="w-4 h-4" />
              <span>Describe Issue with AI</span>
            </Button>
          )}

          {user && (
            <div className="hidden md:flex items-center gap-2.5">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                {user.name} · {isProvider ? 'Provider' : 'Customer'}
              </span>
              <Button variant="secondary" size="sm" onClick={onLogout}>
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </Button>
            </div>
          )}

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
          {!isProvider && (
            <>
              <button
                type="button"
                onClick={() => handleLink('/', 'services-section')}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
              >
                Explore Services
              </button>
              <button
                type="button"
                onClick={() => handleLink('/', 'providers-section')}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
              >
                Verified Pros
              </button>
            </>
          )}

          {isCustomer && (
            <button
              type="button"
              onClick={() => handleLink('/bookings')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
            >
              My Bookings ({bookingCount})
            </button>
          )}

          {isProvider && (
            <>
              <button
                type="button"
                onClick={() => handleLink('/provider', 'provider-queue-section')}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
              >
                Provider Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleLink('/provider', 'provider-listing-section')}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
              >
                My Listing &amp; Availability
              </button>
            </>
          )}

          {!user ? (
            <div className="pt-2 grid grid-cols-2 gap-2">
              <Button variant="secondary" size="md" onClick={() => handleLink('/login')}>
                Login
              </Button>
              <Button variant="primary" size="md" onClick={() => handleLink('/register')}>
                Register
              </Button>
            </div>
          ) : (
            <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 mt-2">
              <span className="text-xs text-slate-600">
                {user.name} ({user.role})
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
