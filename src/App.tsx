import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BookingHistorySection } from './components/BookingHistorySection';
import { BookingModal } from './components/BookingModal';
import { CreateAccountPage } from './components/CreateAccountPage';
import { DemoPortal } from './components/DemoPortal';
import {
  ContactAndFooterSection,
  HeroSection,
  HowItWorksSection,
  ServicesSection,
  WhyAndTestimonialsSection,
} from './components/HomeSections';
import { AppView, Navbar } from './components/Navbar';
import { SignInPage } from './components/SignInPage';
import { ProTab } from './components/dashboards/ProfessionalDashboard';
import {
  INITIAL_DEMO_BOOKINGS,
  INITIAL_SERVICES,
  INITIAL_SUPPORT_REQUESTS,
  STORAGE_KEYS,
} from './data/sanadData';
import { authService } from './services/authService';
import {
  canCustomerCancelBooking,
  canCustomerReviewBooking,
  canProfessionalMutateBooking,
  hasPermission,
  sanitizeProfessionalBookingPatch,
} from './services/rbac';
import {
  AuthSession,
  BookingRecord,
  DemoRole,
  DemoUserAccount,
  PendingAction,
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

  const [currentUser, setCurrentUser] = useState<AuthSession | null>(() =>
    authService.getSession()
  );
  const [demoUsers, setDemoUsers] = useState<DemoUserAccount[]>(() => authService.listUsers());
  const [requestedDashboard, setRequestedDashboard] = useState<DemoRole>(
    () => authService.getSession()?.role ?? 'customer'
  );
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [proInitialTab, setProInitialTab] = useState<ProTab>('overview');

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
    if (view === 'portal' && !currentUser) {
      setPendingAction({ type: 'dashboard' });
      setActiveView('signin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveView(view);
    if (view === 'home') {
      scrollToSection(sectionId || 'top');
    } else {
      if (currentUser && view === 'portal') {
        setRequestedDashboard(currentUser.role);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenSignIn = () => {
    if (currentUser) {
      setRequestedDashboard(currentUser.role);
      setActiveView('portal');
    } else {
      setActiveView('signin');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreateAccount = () => {
    if (currentUser) {
      setRequestedDashboard(currentUser.role);
      setActiveView('portal');
    } else {
      setActiveView('signup');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = () => {
    if (!currentUser) {
      setPendingAction({ type: 'dashboard' });
      setActiveView('signin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setProInitialTab('overview');
    setRequestedDashboard(currentUser.role);
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAcceptJob = () => {
    if (!currentUser) {
      setPendingAction({ type: 'accept_job' });
      setRequestedDashboard('professional');
      setActiveView('signin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (currentUser.role === 'professional') {
      setProInitialTab('requests');
      setRequestedDashboard('professional');
      setActiveView('portal');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Non-professionals are routed strictly to their permitted dashboard (RBAC)
    setRequestedDashboard(currentUser.role);
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (session: AuthSession) => {
    const nextAction = pendingAction;
    setBookingModalOpen(false);
    setCurrentUser(session);
    setDemoUsers(authService.listUsers());
    setRequestedDashboard(session.role);
    setActiveView('portal');
    setPendingAction(null);

    if (session.role === 'customer' && nextAction?.type === 'book') {
      setPreselectedServiceId(nextAction.serviceId);
      setBookingModalOpen(true);
    } else if (session.role === 'professional' && nextAction?.type === 'accept_job') {
      setProInitialTab('requests');
    } else {
      setProInitialTab('overview');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setBookingModalOpen(false);
    setPendingAction(null);
    setProInitialTab('overview');
    void authService.logout();
    setCurrentUser(null);
    setRequestedDashboard('customer');
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuthFromBooking = () => {
    setBookingModalOpen(false);
    setPendingAction({ type: 'book', serviceId: preselectedServiceId });
    setActiveView('signin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoutAndSwitchFromBooking = () => {
    void authService.logout();
    setCurrentUser(null);
    setBookingModalOpen(false);
    setPendingAction({ type: 'book', serviceId: preselectedServiceId });
    setRequestedDashboard('customer');
    setActiveView('signin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Show customer booking triggers to public visitors (redirects to Sign In) and Customers (opens modal)
  const canShowBookingTrigger = !currentUser || hasPermission(currentUser.role, 'booking:create');

  const handleOpenBooking = (serviceId?: string) => {
    if (!currentUser) {
      setPendingAction({ type: 'book', serviceId });
      setRequestedDashboard('customer');
      setActiveView('signin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Strictly block non-customers (Professionals & Admins must never open the customer booking form)
    if (!hasPermission(currentUser.role, 'booking:create')) {
      return;
    }
    setPreselectedServiceId(serviceId);
    setBookingModalOpen(true);
  };

  const handleBookingCreated = (newBooking: BookingRecord) => {
    if (!currentUser || !hasPermission(currentUser.role, 'booking:create')) {
      return;
    }
    const ownerBoundBooking: BookingRecord = {
      ...newBooking,
      customerId: currentUser.userId,
      customerEmail: currentUser.email,
    };
    setBookings((prev) => [ownerBoundBooking, ...prev]);
  };

  const handleUpdateBooking = (bookingId: string, patch: Partial<BookingRecord>) => {
    if (!currentUser) return;

    setBookings((prev) =>
      prev.map((item) => {
        if (item.id !== bookingId) return item;

        if (currentUser.role === 'admin') {
          if (!hasPermission(currentUser.role, 'admin:manage_bookings')) return item;
          return { ...item, ...patch };
        }

        if (currentUser.role === 'professional') {
          if (!canProfessionalMutateBooking(currentUser, item)) return item;
          const safePatch = sanitizeProfessionalBookingPatch(patch);
          return { ...item, ...safePatch };
        }

        if (currentUser.role === 'customer') {
          const isCancelPatch = patch.status === 'Cancelled' && Object.keys(patch).length === 1;
          const isReviewPatch =
            typeof patch.customerRating === 'number' || typeof patch.customerReview === 'string';
          if (isCancelPatch && canCustomerCancelBooking(currentUser, item)) {
            return { ...item, status: 'Cancelled' };
          }
          if (isReviewPatch && canCustomerReviewBooking(currentUser, item)) {
            return {
              ...item,
              customerRating: patch.customerRating,
              customerReview: patch.customerReview,
              reviewedAt: patch.reviewedAt,
            };
          }
          return item;
        }

        return item;
      })
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    if (!currentUser) return;
    handleUpdateBooking(bookingId, { status: 'Cancelled' });
  };

  const handleUpdateService = (serviceId: string, patch: Partial<ServiceItem>) => {
    if (!currentUser || !hasPermission(currentUser.role, 'admin:manage_services')) return;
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
    if (!currentUser || !hasPermission(currentUser.role, 'admin:manage_support')) return;
    setSupportRequests((prev) =>
      prev.map((item) => (item.id === supportId ? { ...item, status } : item))
    );
  };

  const handleUpdateUserAccount = (
    userId: string,
    patch: Partial<Pick<DemoUserAccount, 'role' | 'status' | 'fullName'>>
  ) => {
    if (!currentUser || !hasPermission(currentUser.role, 'admin:manage_users')) return;
    if (userId === currentUser.userId) return;
    const updatedUsers = authService.updateUser(userId, patch, currentUser.role);
    setDemoUsers(updatedUsers);
  };

  const handleResetDemoData = () => {
    setBookings(INITIAL_DEMO_BOOKINGS);
    setServices(INITIAL_SERVICES);
    setSupportRequests(INITIAL_SUPPORT_REQUESTS);
    const resetUsers = authService.resetDemoUsers();
    setDemoUsers(resetUsers);
    const refreshedSession = authService.getSession();
    setCurrentUser(refreshedSession);
    if (refreshedSession) {
      setRequestedDashboard(refreshedSession.role);
    }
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

  const signupPreferredRole =
    pendingAction?.type === 'accept_job'
      ? 'professional'
      : requestedDashboard === 'professional'
        ? 'professional'
        : 'customer';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
      <Navbar
        activeView={activeView}
        currentUser={currentUser}
        onNavigateView={handleNavigateView}
        onOpenDashboard={handleOpenDashboard}
        onOpenBooking={() => handleOpenBooking()}
        onOpenSignIn={handleOpenSignIn}
        onOpenCreateAccount={handleOpenCreateAccount}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeView === 'signin' && !currentUser ? (
            <motion.div
              key="signin-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <SignInPage
                preferredRole={
                  pendingAction?.type === 'accept_job' ? 'professional' : requestedDashboard
                }
                pendingAction={pendingAction}
                onLoginSuccess={handleLoginSuccess}
                onSwitchToCreateAccount={() => setActiveView('signup')}
                onBackHome={() => {
                  setPendingAction(null);
                  handleNavigateView('home', 'top');
                }}
              />
            </motion.div>
          ) : activeView === 'signup' && !currentUser ? (
            <motion.div
              key="signup-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <CreateAccountPage
                preferredRole={signupPreferredRole}
                pendingAction={pendingAction}
                onRegisterSuccess={handleLoginSuccess}
                onSwitchToSignIn={() => setActiveView('signin')}
                onBackHome={() => {
                  setPendingAction(null);
                  handleNavigateView('home', 'top');
                }}
              />
            </motion.div>
          ) : activeView === 'portal' ? (
            <motion.div
              key="portal-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <DemoPortal
                currentUser={currentUser}
                requestedDashboard={requestedDashboard}
                proInitialTab={proInitialTab}
                pendingAction={pendingAction}
                onSelectDashboardTab={(role) => setRequestedDashboard(role)}
                onSwitchToCreateAccount={() => setActiveView('signup')}
                demoUsers={demoUsers}
                onUpdateUserAccount={handleUpdateUserAccount}
                onLoginSuccess={handleLoginSuccess}
                onLogout={handleLogout}
                onBackHome={() => handleNavigateView('home', 'top')}
                bookings={bookings}
                services={services}
                supportRequests={supportRequests}
                onOpenBooking={(serviceId) => handleOpenBooking(serviceId)}
                onUpdateBooking={handleUpdateBooking}
                onUpdateService={handleUpdateService}
                onSubmitSupportRequest={handleSubmitSupportRequest}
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
                currentUser={currentUser}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSearchSubmit={() => {
                  setSelectedCategory('All');
                  scrollToSection('services');
                }}
                onOpenBooking={handleOpenBooking}
                onOpenAcceptJob={handleOpenAcceptJob}
                onOpenSignIn={handleOpenSignIn}
                onOpenCreateAccount={handleOpenCreateAccount}
                onOpenDashboard={handleOpenDashboard}
                onLogout={handleLogout}
              />

              <ServicesSection
                services={services}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onBookService={(id) => handleOpenBooking(id)}
                canBook={canShowBookingTrigger}
              />

              <HowItWorksSection />

              <WhyAndTestimonialsSection
                onOpenBooking={() => handleOpenBooking()}
                canBook={canShowBookingTrigger}
              />

              <BookingHistorySection
                bookings={bookings}
                currentUser={currentUser}
                onCancelBooking={handleCancelBooking}
                onOpenBooking={() => handleOpenBooking()}
                onOpenPortal={handleOpenDashboard}
              />

              <ContactAndFooterSection
                onOpenBooking={() => handleOpenBooking()}
                onOpenPortal={handleOpenDashboard}
                onOpenSignIn={handleOpenSignIn}
                onOpenCreateAccount={handleOpenCreateAccount}
                onNavigateSection={(secId) => handleNavigateView('home', secId)}
                onSubmitSupportRequest={handleSubmitSupportRequest}
                canBook={canShowBookingTrigger}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BookingModal
        isOpen={bookingModalOpen && Boolean(currentUser && currentUser.role === 'customer')}
        onClose={() => setBookingModalOpen(false)}
        services={services}
        existingBookingIds={bookings.map((b) => b.id)}
        initialServiceId={preselectedServiceId}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuthFromBooking}
        onLogoutAndSwitch={handleLogoutAndSwitchFromBooking}
        onBookingCreated={handleBookingCreated}
        onViewBookings={() => handleNavigateView('home', 'bookings')}
        onOpenPortal={handleOpenDashboard}
      />
    </div>
  );
}
