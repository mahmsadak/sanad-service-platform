import { Globe, LogIn, LogOut, Menu, ShieldCheck, User, UserPlus, Wrench, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS, LanguageCode } from '../i18n/types';
import { AuthSession } from '../types/sanad';

export type AppView = 'home' | 'signin' | 'signup' | 'portal';

interface NavbarProps {
  activeView: AppView;
  currentUser: AuthSession | null;
  onNavigateView: (view: AppView, sectionId?: string) => void;
  onOpenDashboard: () => void;
  onOpenBooking: () => void;
  onOpenSignIn: () => void;
  onOpenCreateAccount: () => void;
  onLogout: () => void;
}

export function Navbar({
  activeView,
  currentUser,
  onNavigateView,
  onOpenDashboard,
  onOpenBooking,
  onOpenSignIn,
  onOpenCreateAccount,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const canBook = !currentUser || currentUser.role === 'customer';

  const handleNavClick = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateView(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-2 lg:gap-4">
        {/* Zone 1: Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home', 'top')}
          className="font-display text-xl font-extrabold tracking-tight text-[#0B1F3A] hover:text-[#EA580C] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C] cursor-pointer"
        >
          {t.brand.name}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-3.5 lg:gap-5 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('home', 'services')}
            className="hover:text-[#0B1F3A] hover:underline underline-offset-4 decoration-[#EA580C] decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {t.nav.services}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'how-it-works')}
            className="hover:text-[#0B1F3A] hover:underline underline-offset-4 decoration-[#EA580C] decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'bookings')}
            className="hover:text-[#0B1F3A] hover:underline underline-offset-4 decoration-[#EA580C] decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {t.nav.bookings}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenDashboard();
            }}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              activeView === 'portal'
                ? 'text-[#EA580C] font-semibold underline underline-offset-4 decoration-2'
                : 'hover:text-[#0B1F3A] hover:underline underline-offset-4 decoration-[#EA580C] decoration-2'
            }`}
          >
            {t.nav.dashboard}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'contact')}
            className="hover:text-[#0B1F3A] hover:underline underline-offset-4 decoration-[#EA580C] decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {t.nav.contact}
          </button>
        </nav>

        {/* Zone 3: Language Selector + Auth Controls + Primary CTA + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex items-center">
            <Globe
              className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <select
              aria-label={t.nav.languageLabel}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="ps-7 pe-2 py-2 text-xs font-medium text-[#0B1F3A] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#EA580C] whitespace-nowrap"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeName}
                </option>
              ))}
            </select>
          </div>

          {currentUser ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {currentUser.role === 'customer' && (
                  <User className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                )}
                {currentUser.role === 'professional' && (
                  <Wrench className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                )}
                {currentUser.role === 'admin' && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                )}
                <span className="max-w-[96px] truncate">{currentUser.fullName}</span>
                <span className="text-[10px] font-bold text-[#EA580C] hidden lg:inline">
                  · {t.portal.roles[currentUser.role].title}
                </span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">{t.auth.logoutBtn}</span>
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSignIn();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === 'signin'
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 border-slate-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>{t.auth.signInNav}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCreateAccount();
                }}
                className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === 'signup'
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'text-[#0B1F3A] bg-white hover:bg-slate-50 border-slate-300'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>{t.auth.createAccountNav}</span>
              </button>
            </div>
          )}

          {canBook && (
            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs lg:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg shadow-xs hover:shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
            >
              {t.nav.bookService}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#0B1F3A] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white border-b border-slate-200 px-4 py-4 shadow-md"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleNavClick('home', 'services')}
                className="text-start px-3 py-3 text-sm font-medium text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {t.nav.services}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('home', 'how-it-works')}
                className="text-start px-3 py-3 text-sm font-medium text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {t.nav.howItWorks}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('home', 'bookings')}
                className="text-start px-3 py-3 text-sm font-medium text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {t.nav.bookings}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDashboard();
                }}
                className={`text-start px-3 py-3 text-sm font-medium rounded-lg cursor-pointer ${
                  activeView === 'portal'
                    ? 'text-[#EA580C] bg-orange-50/70 font-semibold'
                    : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50'
                }`}
              >
                {t.nav.dashboard}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('home', 'contact')}
                className="text-start px-3 py-3 text-sm font-medium text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {t.nav.contact}
              </button>

              {currentUser ? (
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDashboard();
                    }}
                    className="flex-1 text-start px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 rounded-lg cursor-pointer truncate"
                  >
                    {currentUser.fullName} · {t.portal.roles[currentUser.role].title}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.auth.logoutBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenSignIn();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    <span>{t.auth.signInNav}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenCreateAccount();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    <span>{t.auth.createAccountNav}</span>
                  </button>
                </div>
              )}

              {canBook && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenBooking();
                  }}
                  className="mt-2 sm:hidden px-4 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg transition-all cursor-pointer"
                >
                  {t.nav.bookService}
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
