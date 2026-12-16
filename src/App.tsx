import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, SearchX, Sparkles } from 'lucide-react';
import { AIConciergeDrawer } from './components/AIConciergeDrawer';
import { BookingModal, type BookingDraft } from './components/BookingModal';
import { HomeownerBookingsView, ProviderHubView } from './components/Dashboards';
import { HeroDiscovery } from './components/HeroDiscovery';
import { Navbar, type ActiveView } from './components/Navbar';
import { ProviderCard } from './components/ProviderCard';
import { ProviderProfileModal } from './components/ProviderProfileModal';
import { ServiceCatalog } from './components/ServiceCatalog';
import {
  Button,
  ProviderCardSkeleton,
  ToastProvider,
  useToast,
} from './components/ui/DesignSystem';
import { api } from './services/api';
import type {
  Booking,
  BookingStatus,
  ConciergeAutoFill,
  Provider,
  RecommendedProvider,
  ServiceCategory,
  SortMode,
} from './types';

function MarketplaceContent() {
  const { pushToast } = useToast();

  const [activeView, setActiveView] = useState<ActiveView>('marketplace');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<RecommendedProvider[]>([]);
  const [allProviders, setAllProviders] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');

  const [loadingProviders, setLoadingProviders] = useState<boolean>(true);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(true);

  const [profileProvider, setProfileProvider] = useState<RecommendedProvider | null>(null);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);

  const [conciergeOpen, setConciergeOpen] = useState<boolean>(false);
  const [conciergeTab, setConciergeTab] = useState<'chat' | 'diagnose'>('chat');
  const [conciergePrompt, setConciergePrompt] = useState<string | undefined>(undefined);

  // Initial load: categories, full provider roster, and bookings
  useEffect(() => {
    api
      .getCategories()
      .then((res) => setCategories(res.categories))
      .catch(() => {});

    api
      .recommendProviders({ sort: 'recommended' })
      .then((res) => setAllProviders(res.providers))
      .catch(() => {});

    api
      .getBookings()
      .then((res) => setBookings(res.bookings))
      .catch(() => {})
      .finally(() => setLoadingBookings(false));
  }, []);

  // Reactive smart provider ranking fetch whenever category, area, query, or sortMode changes
  const fetchRecommended = useCallback(async () => {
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
  }, [selectedCategory, selectedArea, searchQuery, sortMode, pushToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecommended();
    }, 120);
    return () => clearTimeout(timer);
  }, [fetchRecommended]);

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'marketplace' && sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenConcierge = (tab: 'chat' | 'diagnose' = 'chat', prefillText?: string) => {
    setConciergeTab(tab);
    setConciergePrompt(prefillText);
    setConciergeOpen(true);
  };

  const handleAutoFillBooking = async (
    autoFill: ConciergeAutoFill,
    diagnosisSummary?: string
  ) => {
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

  const myBookingCount = bookings.filter(
    (b) => b.customerEmail.toLowerCase() === 'alex.rivera@example.com'
  ).length;

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenConcierge={(tab) => handleOpenConcierge(tab || 'chat')}
        bookingCount={myBookingCount}
      />

      <main className="flex-1">
        {activeView === 'marketplace' && (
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
                        setBookingDraft({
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

        {activeView === 'bookings' && (
          <HomeownerBookingsView
            bookings={bookings}
            loading={loadingBookings}
            onUpdateStatus={handleUpdateBookingStatus}
            onExploreServices={() => handleNavigate('marketplace', 'services-section')}
          />
        )}

        {activeView === 'provider-hub' && (
          <ProviderHubView
            providers={allProviders}
            bookings={bookings}
            onUpdateStatus={handleUpdateBookingStatus}
          />
        )}
      </main>

      {/* Clean Marketplace Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-slate-900">Homewell</span>
            <span aria-hidden="true">·</span>
            <span>Verified Local Home Services Marketplace</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('marketplace', 'services-section')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('bookings')}
              className="hover:text-slate-900 cursor-pointer"
            >
              My Bookings
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('provider-hub')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Provider Hub
            </button>
            <span>© 2026 Homewell Inc.</span>
          </div>
        </div>
      </footer>

      {/* Floating Concierge Launcher */}
      {!conciergeOpen && (
        <button
          type="button"
          onClick={() => handleOpenConcierge('chat')}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-slate-800 transition-transform hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          <MessageSquare className="w-4 h-4 text-teal-300" />
          <span>AI Concierge</span>
        </button>
      )}

      {/* Modals & Drawers */}
      <ProviderProfileModal
        provider={profileProvider}
        onClose={() => setProfileProvider(null)}
        onBookProvider={(pro, slot) => {
          setProfileProvider(null);
          setBookingDraft({
            provider: pro,
            scheduledDate: slot?.dateISO,
            timeSlot: slot?.timeWindow,
          });
        }}
      />

      <BookingModal
        draft={bookingDraft}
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
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <MarketplaceContent />
    </ToastProvider>
  );
}
