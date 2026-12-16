import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, SearchX, Sparkles } from 'lucide-react';
import { AIConciergeDrawer } from './components/AIConciergeDrawer';
import { LoginPage, RegisterPage } from './components/AuthPages';
import { BookingModal, type BookingDraft } from './components/BookingModal';
import { HomeownerBookingsView, ProviderHubView } from './components/Dashboards';
import { HeroDiscovery } from './components/HeroDiscovery';
import { Navbar, type ActiveRoute } from './components/Navbar';
import { ProviderCard } from './components/ProviderCard';
import { ProviderProfileModal } from './components/ProviderProfileModal';
import { ServiceCatalog } from './components/ServiceCatalog';
import {
  Button,
  ProviderCardSkeleton,
  ToastProvider,
  useToast,
} from './components/ui/DesignSystem';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';
import type {
  AuthUser,
  Booking,
  BookingStatus,
  ConciergeAutoFill,
  Provider,
  RecommendedProvider,
  ServiceCategory,
  SortMode,
} from './types';

function normalizeRoute(pathname: string): ActiveRoute {
  if (pathname === '/login') return '/login';
  if (pathname === '/register') return '/register';
  if (pathname === '/bookings') return '/bookings';
  if (pathname === '/provider') return '/provider';
  return '/';
}

function MarketplaceContent() {
  const { pushToast } = useToast();
  const { user, isAuthenticated, logout } = useAuth();

  const [currentRoute, setCurrentRoute] = useState<ActiveRoute>(() =>
    normalizeRoute(window.location.pathname)
  );
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<RecommendedProvider[]>([]);
  const [allProviders, setAllProviders] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');

  const [loadingProviders, setLoadingProviders] = useState<boolean>(true);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(false);

  const [profileProvider, setProfileProvider] = useState<RecommendedProvider | null>(null);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);

  const [conciergeOpen, setConciergeOpen] = useState<boolean>(false);
  const [conciergeTab, setConciergeTab] = useState<'chat' | 'diagnose'>('chat');
  const [conciergePrompt, setConciergePrompt] = useState<string | undefined>(undefined);

  const navigateTo = useCallback((route: ActiveRoute, sectionId?: string, replace = false) => {
    if (window.location.pathname !== route) {
      if (replace) {
        window.history.replaceState({}, '', route);
      } else {
        window.history.pushState({}, '', route);
      }
    }
    setCurrentRoute(route);
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Strict Role & Auth Route Guards
  useEffect(() => {
    if (!user) {
      if (currentRoute === '/bookings' || currentRoute === '/provider') {
        pushToast({
          tone: 'info',
          title: 'Sign in required',
          description: 'Please sign in to access your dashboard.',
        });
        navigateTo('/login', undefined, true);
      }
      return;
    }

    if (user.role === 'provider') {
      if (currentRoute !== '/provider') {
        if (currentRoute === '/bookings') {
          pushToast({
            tone: 'info',
            title: 'Provider account active',
            description: 'Customer booking views are restricted to Customer accounts.',
          });
        }
        setConciergeOpen(false);
        setBookingDraft(null);
        setProfileProvider(null);
        navigateTo('/provider', undefined, true);
      }
      return;
    }

    if (user.role === 'customer') {
      if (currentRoute === '/provider') {
        pushToast({
          tone: 'info',
          title: 'Provider workspace restricted',
          description: 'Only Service Provider accounts can access the Provider Hub.',
        });
        navigateTo('/', undefined, true);
      } else if (currentRoute === '/login' || currentRoute === '/register') {
        navigateTo('/', undefined, true);
      }
    }
  }, [user, currentRoute, navigateTo, pushToast]);

  // Initial public catalog load
  useEffect(() => {
    api
      .getCategories()
      .then((res) => setCategories(res.categories))
      .catch(() => {});

    api
      .recommendProviders({ sort: 'recommended' })
      .then((res) => setAllProviders(res.providers))
      .catch(() => {});
  }, []);

  // Load role-scoped bookings only when authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) {
      setBookings([]);
      setLoadingBookings(false);
      return;
    }
    let active = true;
    setLoadingBookings(true);
    api
      .getBookings()
      .then((res) => {
        if (active) setBookings(res.bookings);
      })
      .catch(() => {
        if (active) setBookings([]);
      })
      .finally(() => {
        if (active) setLoadingBookings(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, user]);

  // Reactive smart provider ranking fetch (skip for provider role)
  const fetchRecommended = useCallback(async () => {
    if (user?.role === 'provider') return;
    setLoadingProviders(true);
    try {
      const res = await api.recommendProviders({
        category: selectedCategory,
        area: selectedArea,
        query: searchQuery,
        sort: sortMode,
      });
      setProviders(res.providers);
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Could not load service pros',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setLoadingProviders(false);
    }
  }, [selectedCategory, selectedArea, searchQuery, sortMode, user?.role, pushToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecommended();
    }, 120);
    return () => clearTimeout(timer);
  }, [fetchRecommended]);

  const handleOpenConcierge = (tab: 'chat' | 'diagnose' = 'chat', prefillText?: string) => {
    if (user?.role === 'provider') return;
    setConciergeTab(tab);
    setConciergePrompt(prefillText);
    setConciergeOpen(true);
  };

  const openBookingWithAuthCheck = (draft: BookingDraft) => {
    if (!user) {
      pushToast({
        tone: 'info',
        title: 'Customer sign-in required',
        description: 'Please sign in or register as a Customer to book this specialist.',
      });
      navigateTo('/login');
      return;
    }
    if (user.role !== 'customer') {
      pushToast({
        tone: 'error',
        title: 'Customer account required',
        description: 'Service Provider accounts cannot create customer bookings.',
      });
      return;
    }
    setBookingDraft(draft);
  };

  const handleAutoFillBooking = async (
    autoFill: ConciergeAutoFill,
    diagnosisSummary?: string
  ) => {
    if (!user || user.role !== 'customer') {
      pushToast({
        tone: 'info',
        title: 'Sign in as a Customer to book',
        description: 'Create or sign in to a Customer account to confirm your booking.',
      });
      navigateTo('/login');
      return;
    }

    let targetProvider: Provider | undefined = allProviders.find(
      (p) => p.id === autoFill.recommendedProviderId
    );
    if (!targetProvider) {
      try {
        const res = await api.recommendProviders({
          category: autoFill.categorySlug,
          area: autoFill.area || 'all',
          sort: 'recommended',
        });
        targetProvider = res.providers[0] || allProviders[0];
      } catch {
        targetProvider = allProviders[0];
      }
    }
    if (!targetProvider) return;

    setBookingDraft({
      provider: targetProvider,
      serviceTitle: autoFill.serviceTitle,
      area: autoFill.area || targetProvider.area,
      scheduledDate: autoFill.preferredDate || '2026-12-17',
      timeSlot: autoFill.preferredTimeSlot || '08:00 AM - 10:00 AM',
      urgency: autoFill.urgency || 'Standard',
      notes: autoFill.notes,
      diagnosisSummary,
    });
    pushToast({
      tone: 'info',
      title: 'Booking form pre-filled',
      description: `Matched ${targetProvider.name} for ${autoFill.serviceTitle}.`,
    });
  };

  const handleUpdateBookingStatus = async (id: string, status: BookingStatus) => {
    try {
      const { booking } = await api.updateBookingStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? booking : b)));
      pushToast({
        tone: 'success',
        title: `Booking ${booking.referenceCode} updated`,
        description: `Status is now ${booking.status}.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  const handleAuthSuccess = (authedUser: AuthUser) => {
    if (authedUser.role === 'provider') {
      navigateTo('/provider', undefined, true);
    } else {
      navigateTo('/', undefined, true);
    }
  };

  const handleLogout = async () => {
    await logout();
    setBookings([]);
    setBookingDraft(null);
    setProfileProvider(null);
    setConciergeOpen(false);
    pushToast({ tone: 'info', title: 'Signed out', description: 'You have been logged out.' });
    navigateTo('/login', undefined, true);
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const isProvider = user?.role === 'provider';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentRoute={currentRoute}
        user={user}
        onNavigate={navigateTo}
        onOpenConcierge={(tab) => handleOpenConcierge(tab || 'chat')}
        onLogout={handleLogout}
        bookingCount={bookings.length}
      />

      <main className="flex-1">
        {currentRoute === '/login' && !user && (
          <LoginPage
            onSuccess={handleAuthSuccess}
            onGoRegister={() => navigateTo('/register')}
          />
        )}

        {currentRoute === '/register' && !user && (
          <RegisterPage
            categories={categories}
            onSuccess={handleAuthSuccess}
            onGoLogin={() => navigateTo('/login')}
          />
        )}

        {/* Customer / Public Marketplace View (Strictly blocked for Provider role) */}
        {currentRoute === '/' && !isProvider && (
          <>
            <HeroDiscovery
              categories={categories}
              selectedCategory={selectedCategory}
              selectedArea={selectedArea}
              searchQuery={searchQuery}
              onSelectCategory={(slug) => {
                setSelectedCategory(slug);
                if (slug !== 'all') {
                  setTimeout(() => {
                    document
                      .getElementById('providers-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }, 80);
                }
              }}
              onSelectArea={setSelectedArea}
              onSearchChange={setSearchQuery}
              onSearchSubmit={() => {
                fetchRecommended();
                document
                  .getElementById('providers-section')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenConcierge={handleOpenConcierge}
            />

            <ServiceCatalog
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={(slug) => {
                setSelectedCategory(slug);
                document
                  .getElementById('providers-section')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Smart Provider Match & Ranking Section */}
            <section
              id="providers-section"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-teal-700">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Smart Provider Match & Ranking Engine</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 tracking-tight">
                    {activeCategoryObj
                      ? `${activeCategoryObj.name} Specialists`
                      : 'Verified Local Specialists'}
                    {selectedArea !== 'all' ? ` near ${selectedArea}` : ''}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 tabular-nums">
                    Showing {providers.length} vetted specialist{providers.length === 1 ? '' : 's'} ·
                    Ranked by completion rate, proximity, ratings, and fair pricing
                  </p>
                </div>

                {/* Sort Toggle */}
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto">
                  {(
                    [
                      { id: 'recommended', label: 'AI Recommended' },
                      { id: 'rating', label: 'Highest Rated' },
                      { id: 'price', label: 'Lowest Price' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortMode(opt.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        sortMode === opt.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {loadingProviders ? (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ProviderCardSkeleton key={i} />
                  ))}
                </div>
              ) : providers.length === 0 ? (
                <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
                  <SearchX className="w-8 h-8 text-slate-400 mx-auto" />
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    No matching pros found
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Try clearing your search keyword or switching neighborhood area filters—or let
                    the AI Concierge match the closest available specialist.
                  </p>
                  <div className="pt-2 flex items-center justify-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedCategory('all');
                        setSelectedArea('all');
                        setSearchQuery('');
                      }}
                    >
                      Reset Filters
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenConcierge('chat', searchQuery || undefined)}
                    >
                      Ask AI Concierge
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {providers.map((pro) => (
                    <ProviderCard
                      key={pro.id}
                      provider={pro}
                      onViewProfile={setProfileProvider}
                      onBookNow={(p) =>
                        openBookingWithAuthCheck({
                          provider: p,
                          area: selectedArea !== 'all' ? selectedArea : p.area,
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Customer Bookings View (Strictly Customer Role) */}
        {currentRoute === '/bookings' && user?.role === 'customer' && (
          <HomeownerBookingsView
            user={user}
            bookings={bookings}
            loading={loadingBookings}
            onUpdateStatus={handleUpdateBookingStatus}
            onExploreServices={() => navigateTo('/', 'services-section')}
          />
        )}

        {/* Service Provider Workspace (Strictly Provider Role) */}
        {currentRoute === '/provider' && user?.role === 'provider' && (
          <ProviderHubView
            user={user}
            bookings={bookings}
            loading={loadingBookings}
            onUpdateStatus={handleUpdateBookingStatus}
          />
        )}
      </main>

      {/* Clean Role-Aware Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-slate-900">Homewell</span>
            <span aria-hidden="true">·</span>
            <span>Verified Local Home Services Marketplace</span>
          </div>
          <div className="flex items-center gap-5">
            {!isProvider && (
              <button
                type="button"
                onClick={() => navigateTo('/', 'services-section')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Services
              </button>
            )}
            {user?.role === 'customer' && (
              <button
                type="button"
                onClick={() => navigateTo('/bookings')}
                className="hover:text-slate-900 cursor-pointer"
              >
                My Bookings
              </button>
            )}
            {isProvider && (
              <button
                type="button"
                onClick={() => navigateTo('/provider')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Provider Workspace
              </button>
            )}
            {!user && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('/login')}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/register')}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
            <span>© 2026 Homewell Inc.</span>
          </div>
        </div>
      </footer>

      {/* Floating Concierge Launcher (Customer / Discovery Only) */}
      {!isProvider && !conciergeOpen && (
        <button
          type="button"
          onClick={() => handleOpenConcierge('chat')}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-slate-800 transition-transform hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          <MessageSquare className="w-4 h-4 text-teal-300" />
          <span>AI Concierge</span>
        </button>
      )}

      {/* Customer-Only Modals & Drawers */}
      {!isProvider && (
        <>
          <ProviderProfileModal
            provider={profileProvider}
            user={user}
            onClose={() => setProfileProvider(null)}
            onRequireLogin={() => navigateTo('/login')}
            onBookProvider={(pro, slot) => {
              setProfileProvider(null);
              openBookingWithAuthCheck({
                provider: pro,
                scheduledDate: slot?.dateISO,
                timeSlot: slot?.timeWindow,
              });
            }}
          />

          <BookingModal
            draft={bookingDraft}
            user={user}
            categories={categories}
            onClose={() => setBookingDraft(null)}
            onBookingCreated={(created) => {
              setBookings((prev) => [created, ...prev]);
            }}
          />

          <AIConciergeDrawer
            open={conciergeOpen}
            initialTab={conciergeTab}
            initialPrompt={conciergePrompt}
            area={selectedArea}
            onClose={() => setConciergeOpen(false)}
            onAutoFillBooking={handleAutoFillBooking}
          />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MarketplaceContent />
      </AuthProvider>
    </ToastProvider>
  );
}
