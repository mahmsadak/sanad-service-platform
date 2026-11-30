import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BookingHistorySection } from './components/BookingHistorySection';
import { BookingModal } from './components/BookingModal';
import { DemoPortal } from './components/DemoPortal';
import {
  ContactAndFooterSection,
  HeroSection,
  HowItWorksSection,
  ServicesSection,
  WhyAndTestimonialsSection,
} from './components/HomeSections';
import { AppView, Navbar } from './components/Navbar';
import {
  INITIAL_DEMO_BOOKINGS,
  INITIAL_SERVICES,
  INITIAL_SUPPORT_REQUESTS,
  STORAGE_KEYS,
} from './data/sanadData';
import { useLanguage } from './i18n/LanguageContext';
import {
  BookingRecord,
  DemoSession,
  ServiceCategory,
  ServiceItem,
  SupportRequest,
} from './types/sanad';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const { t } = useLanguage();
  const [activeView, setActiveView] = useState<AppView>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>('All');

  const [services, setServices] = useState<ServiceItem[]>(() =>
    loadFromStorage<ServiceItem[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES)
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    loadFromStorage<BookingRecord[]>(STORAGE_KEYS.BOOKINGS, INITIAL_DEMO_BOOKINGS)
  );
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>(() =>
    loadFromStorage<SupportRequest[]>(STORAGE_KEYS.SUPPORT, INITIAL_SUPPORT_REQUESTS)
  );
  const [session, setSession] = useState<DemoSession | null>(() =>
    loadFromStorage<DemoSession | null>(STORAGE_KEYS.SESSION, null)
  );

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    } catch {
      // Ignore storage quota issues
    }
  }, [services]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SUPPORT, JSON.stringify(supportRequests));
    } catch {
      // Ignore storage quota issues
    }
  }, [supportRequests]);

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [session]);

  const scrollToSection = (sectionId: string) => {
    window.setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 110);
  };

  const handleNavigateView = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'home') {
      scrollToSection(sectionId || 'top');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenBooking = (serviceId?: string) => {
    setPreselectedServiceId(serviceId);
    setBookingModalOpen(true);
  };

  const handleBookingCreated = (newBooking: BookingRecord) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  const handleUpdateBooking = (bookingId: string, patch: Partial<BookingRecord>) => {
    setBookings((prev) =>
      prev.map((item) => (item.id === bookingId ? { ...item, ...patch } : item))
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    handleUpdateBooking(bookingId, { status: 'Cancelled' });
  };

  const handleUpdateService = (serviceId: string, patch: Partial<ServiceItem>) => {
    setServices((prev) =>
      prev.map((item) => (item.id === serviceId ? { ...item, ...patch } : item))
    );
  };

  const handleSubmitSupportRequest = (payload: {
    name: string;
    email: string;
    message: string;
  }) => {
    const newInquiry: SupportRequest = {
      id: `SUP-DEMO-${Math.floor(200 + Math.random() * 800)}`,
      name: payload.name,
      email: payload.email,
      message: payload.message,
      status: 'Open',
      createdAt: new Date().toISOString(),
      isDemoSample: false,
    };
    setSupportRequests((prev) => [newInquiry, ...prev]);
  };

  const handleUpdateSupportStatus = (supportId: string, status: 'Open' | 'Resolved') => {
    setSupportRequests((prev) =>
      prev.map((item) => (item.id === supportId ? { ...item, status } : item))
    );
  };

  const handleResetDemoData = () => {
    setBookings(INITIAL_DEMO_BOOKINGS);
    setServices(INITIAL_SERVICES);
    setSupportRequests(INITIAL_SUPPORT_REQUESTS);
    try {
      window.localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(INITIAL_DEMO_BOOKINGS));
      window.localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
      window.localStorage.setItem(
        STORAGE_KEYS.SUPPORT,
        JSON.stringify(INITIAL_SUPPORT_REQUESTS)
      );
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
      <Navbar
        activeView={activeView}
        onNavigateView={handleNavigateView}
        onOpenBooking={() => handleOpenBooking()}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeView === 'portal' ? (
            <motion.div
              key="portal-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <DemoPortal
                session={session}
                onLogin={(newSession) => setSession(newSession)}
                onLogout={() => setSession(null)}
                onBackHome={() => handleNavigateView('home', 'top')}
                bookings={bookings}
                services={services}
                supportRequests={supportRequests}
                onOpenBooking={() => handleOpenBooking()}
                onUpdateBooking={handleUpdateBooking}
                onUpdateService={handleUpdateService}
                onUpdateSupportStatus={handleUpdateSupportStatus}
                onResetDemoData={handleResetDemoData}
              />
            </motion.div>
          ) : (
            <motion.div
              key="home-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <HeroSection
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSearchSubmit={() => {
                  setSelectedCategory('All');
                  scrollToSection('services');
                }}
                onOpenBooking={handleOpenBooking}
                onOpenPortal={() => handleNavigateView('portal')}
              />

              <ServicesSection
                services={services}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onBookService={(id) => handleOpenBooking(id)}
              />

              <HowItWorksSection />

              <WhyAndTestimonialsSection onOpenBooking={() => handleOpenBooking()} />

              <BookingHistorySection
                bookings={bookings}
                onCancelBooking={handleCancelBooking}
                onOpenBooking={() => handleOpenBooking()}
                onOpenPortal={() => handleNavigateView('portal')}
              />

              <ContactAndFooterSection
                onOpenBooking={() => handleOpenBooking()}
                onOpenPortal={() => handleNavigateView('portal')}
                onNavigateSection={(secId) => handleNavigateView('home', secId)}
                onSubmitSupportRequest={handleSubmitSupportRequest}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        services={services}
        existingBookingIds={bookings.map((b) => b.id)}
        initialServiceId={preselectedServiceId}
        onBookingCreated={handleBookingCreated}
        onViewBookings={() => handleNavigateView('home', 'bookings')}
        onOpenPortal={() => {
          setSession({ role: 'customer', displayName: t.portal.roles.customer.defaultName });
          handleNavigateView('portal');
        }}
      />
    </div>
  );
}
