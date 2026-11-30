import {
  Activity,
  ArrowLeft,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  ShieldCheck,
  Star,
  User,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import {
  PROPERTY_TYPES,
  SAMPLE_CUSTOMERS,
  SAMPLE_TECHNICIANS,
  formatInr,
} from '../data/sanadData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedCategory,
  getTranslatedPropertyLabel,
  getTranslatedStatus,
} from '../i18n/translations';
import {
  BookingRecord,
  BookingStatus,
  DemoRole,
  DemoSession,
  PropertyType,
  ServiceCategory,
  ServiceItem,
  SupportRequest,
} from '../types/sanad';
import { BookingProgressBar, StatusLabel } from './StatusLabel';

interface DemoPortalProps {
  session: DemoSession | null;
  onLogin: (session: DemoSession) => void;
  onLogout: () => void;
  onBackHome: () => void;
  bookings: BookingRecord[];
  services: ServiceItem[];
  supportRequests: SupportRequest[];
  onOpenBooking: () => void;
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onUpdateService: (serviceId: string, patch: Partial<ServiceItem>) => void;
  onUpdateSupportStatus: (supportId: string, status: 'Open' | 'Resolved') => void;
  onResetDemoData: () => void;
}

const ROLE_ORDER: DemoRole[] = ['customer', 'professional', 'admin'];

export function DemoPortal({
  session,
  onLogin,
  onLogout,
  onBackHome,
  bookings,
  services,
  supportRequests,
  onOpenBooking,
  onUpdateBooking,
  onUpdateService,
  onUpdateSupportStatus,
  onResetDemoData,
}: DemoPortalProps) {
  const { t, dir } = useLanguage();
  const [customName, setCustomName] = useState('');
  const [selectedRole, setSelectedRole] = useState<DemoRole>('customer');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const handleRoleLogin = (role: DemoRole, fallbackName: string) => {
    const nameToUse = customName.trim() || fallbackName;
    onLogin({ role, displayName: nameToUse });
  };

  const handleQuickSwitch = (role: DemoRole) => {
    onLogin({
      role,
      displayName: t.portal.roles[role].defaultName,
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Context & Role Switcher Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0B1F3A] bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft
                className={`w-3.5 h-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              <span>{t.portal.backHome}</span>
            </button>
            <span className="text-xs text-slate-400" aria-hidden="true">
              /
            </span>
            <span className="text-xs font-semibold text-[#0B1F3A]">
              {session
                ? `${t.nav.demoPortal} · ${t.portal.roles[session.role].title} ${t.portal.dashboardBreadcrumbSuffix}`
                : t.portal.roleSelectionBreadcrumb}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Accessible Role Switcher */}
            <div
              role="group"
              aria-label={t.portal.roleSelectionBreadcrumb}
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs"
            >
              {ROLE_ORDER.map((role) => {
                const isActive = session?.role === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleQuickSwitch(role)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                    }`}
                  >
                    {t.portal.roles[role].title}
                  </button>
                );
              })}
            </div>

            {session && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.portal.roleSelectorBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Explicit Demo Disclaimer Banner */}
        <div className="mb-6 p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <p className="text-xs text-slate-600 leading-relaxed">{t.portal.disclaimer}</p>
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              showToast(t.portal.resetConfirmToast);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.portal.resetSampleBtn}</span>
          </button>
        </div>

        {/* Action Feedback Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              role="status"
              className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 shadow-2xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {!session ? (
          /* Role Selection / Demo Login Screen */
          <div>
            <div className="max-w-2xl mb-8">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] text-balance">
                {t.portal.loginTitle}
              </h1>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{t.portal.loginSubtitle}</p>

              <div className="mt-5 max-w-sm">
                <label
                  htmlFor="demo-display-name"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {t.portal.optionalNameLabel}
                </label>
                <input
                  id="demo-display-name"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={t.portal.optionalNamePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ROLE_ORDER.map((role) => {
                const card = t.portal.roles[role];
                const isSelected = selectedRole === role;
                return (
                  <div
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`bg-white rounded-2xl border p-6 flex flex-col justify-between transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md ${
                      isSelected
                        ? 'border-[#EA580C] ring-2 ring-[#EA580C]/20 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-11 h-11 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center">
                          {role === 'customer' && <User className="w-5 h-5" />}
                          {role === 'professional' && <Wrench className="w-5 h-5" />}
                          {role === 'admin' && <ShieldCheck className="w-5 h-5" />}
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                          {t.portal.demoPersonaTag}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                        {card.title}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t.portal.sampleProfilePrefix} {card.defaultName}
                      </p>
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">{card.subtitle}</p>

                      <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                        {card.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRoleLogin(role, card.defaultName);
                      }}
                      className="mt-6 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] active:scale-[0.98] rounded-lg transition-all cursor-pointer"
                    >
                      {t.portal.openRoleBtnPrefix} {card.title}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : session.role === 'customer' ? (
          <CustomerDashboard
            session={session}
            bookings={bookings}
            onOpenBooking={onOpenBooking}
            onUpdateBooking={onUpdateBooking}
            onNotify={showToast}
          />
        ) : session.role === 'professional' ? (
          <ProfessionalDashboard
            session={session}
            bookings={bookings}
            onUpdateBooking={onUpdateBooking}
            onNotify={showToast}
          />
        ) : (
          <AdminDashboard
            session={session}
            bookings={bookings}
            services={services}
            supportRequests={supportRequests}
            onUpdateBooking={onUpdateBooking}
            onUpdateService={onUpdateService}
            onUpdateSupportStatus={onUpdateSupportStatus}
          />
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   1. CUSTOMER DASHBOARD
   ============================================================================ */
function CustomerDashboard({
  session,
  bookings,
  onOpenBooking,
  onUpdateBooking,
  onNotify,
}: {
  session: DemoSession;
  bookings: BookingRecord[];
  onOpenBooking: () => void;
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onNotify: (msg: string) => void;
}) {
  const { t } = useLanguage();
  const c = t.portal.customerDash;

  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [openTechCardId, setOpenTechCardId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [reviewOpenId, setReviewOpenId] = useState<string | null>(null);
  const [draftRating, setDraftRating] = useState<Record<string, number>>({});
  const [draftReview, setDraftReview] = useState<Record<string, string>>({});
  const [reviewError, setReviewError] = useState<string>('');

  const activeBookings = bookings.filter(
    (b) =>
      b.status === 'Requested' ||
      b.status === 'Assigned' ||
      b.status === 'Accepted' ||
      b.status === 'In Progress'
  );
  const completedBookings = bookings.filter((b) => b.status === 'Completed');

  const filtered = bookings.filter((b) => {
    if (filter === 'active') {
      return (
        b.status === 'Requested' ||
        b.status === 'Assigned' ||
        b.status === 'Accepted' ||
        b.status === 'In Progress'
      );
    }
    if (filter === 'completed') return b.status === 'Completed';
    if (filter === 'cancelled') return b.status === 'Cancelled';
    return true;
  });

  const handleReviewSubmit = (e: FormEvent, bookingId: string) => {
    e.preventDefault();
    setReviewError('');
    const rating = draftRating[bookingId] ?? 5;
    const text = (draftReview[bookingId] ?? '').trim();
    if (text.length < 5) {
      setReviewError(c.reviewError);
      return;
    }
    onUpdateBooking(bookingId, {
      customerRating: rating,
      customerReview: text,
      reviewedAt: new Date().toISOString(),
    });
    setReviewOpenId(null);
    onNotify(c.reviewSavedToast);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Customer Profile & Welcome Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-2xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
            <User className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">{c.profileTag}</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mt-0.5">
              {c.welcomePrefix} {session.displayName}
            </h1>
            <p className="text-xs text-slate-600 mt-1">{c.sampleDetails}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenBooking}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg shadow-2xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
        >
          {c.bookNewBtn}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{c.kpiTotal}</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
              {bookings.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{c.kpiTotalDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1F3A] flex items-center justify-center shrink-0">
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{c.kpiActive}</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#EA580C] mt-1">
              {activeBookings.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{c.kpiActiveDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{c.kpiCompleted}</p>
            <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
              {completedBookings.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{c.kpiCompletedDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">{c.historyTitle}</h2>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {(['all', 'active', 'completed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {c.tabs[tab]}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ClipboardList className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm text-slate-600">{c.emptyMsg}</p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
            >
              {c.bookNewBtn}
            </button>
          </div>
        ) : (
          filtered.map((booking) => {
            const techProfile = booking.assignedTechnician
              ? SAMPLE_TECHNICIANS.find((tech) => tech.name === booking.assignedTechnician)
              : null;
            const isTechOpen = openTechCardId === booking.id;
            const isEligibleToCancel =
              booking.status === 'Requested' ||
              booking.status === 'Assigned' ||
              booking.status === 'Accepted';
            const isConfirmingCancel = confirmCancelId === booking.id;
            const isReviewing = reviewOpenId === booking.id;
            const currentRating = draftRating[booking.id] ?? booking.customerRating ?? 5;
            const localizedService = getServiceTranslation(
              booking.serviceId,
              booking.serviceName,
              '',
              '',
              t
            ).name;

            return (
              <div key={booking.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                        {booking.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getTranslatedPropertyLabel(booking.propertyType, t)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular" dir="ltr">
                        {booking.preferredDate} ({booking.preferredTime})
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                      {localizedService}
                    </h3>
                    <p className="text-xs text-slate-600">{booking.address}</p>
                    <p className="text-xs text-slate-700">{booking.problemDescription}</p>
                    {booking.technicianNotes && (
                      <p className="text-xs text-slate-500">
                        <strong className="text-[#0B1F3A]">{c.techNotePrefix}</strong>{' '}
                        {booking.technicianNotes}
                      </p>
                    )}

                    <div className="pt-2 max-w-xl">
                      <BookingProgressBar status={booking.status} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="text-start lg:text-end me-1">
                      <StatusLabel status={booking.status} />
                      <p className="font-mono-tabular text-xs font-semibold text-[#0B1F3A] mt-1.5">
                        {formatInr(booking.samplePriceInr)}
                      </p>
                    </div>

                    {techProfile && (
                      <button
                        type="button"
                        onClick={() => setOpenTechCardId(isTechOpen ? null : booking.id)}
                        className="px-3 py-2 text-xs font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isTechOpen ? c.hideProBtn : c.viewProBtn}
                      </button>
                    )}

                    {booking.status === 'Completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewError('');
                          setReviewOpenId(isReviewing ? null : booking.id);
                          setDraftRating((prev) => ({
                            ...prev,
                            [booking.id]: booking.customerRating ?? 5,
                          }));
                          setDraftReview((prev) => ({
                            ...prev,
                            [booking.id]: booking.customerReview ?? '',
                          }));
                        }}
                        className="px-3 py-2 text-xs font-semibold text-[#EA580C] bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {booking.customerReview ? c.editReviewBtn : c.rateReviewBtn}
                      </button>
                    )}

                    {isEligibleToCancel && !isConfirmingCancel && (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(booking.id)}
                        className="px-3 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {c.cancelBookingBtn}
                      </button>
                    )}

                    {isEligibleToCancel && isConfirmingCancel && (
                      <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateBooking(booking.id, { status: 'Cancelled' });
                            setConfirmCancelId(null);
                            onNotify(c.cancelledToast);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded cursor-pointer"
                        >
                          {c.confirmCancelBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="px-2 py-1 text-[11px] font-medium text-slate-700 cursor-pointer"
                        >
                          {c.keepBtn}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sample Professional Details Card */}
                {isTechOpen && techProfile && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <p className="text-slate-500">{c.assignedTechLabel}</p>
                      <p className="font-bold text-[#0B1F3A] mt-0.5">{techProfile.name}</p>
                      <p className="text-slate-600 mt-0.5">{techProfile.specialty}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{c.serviceZoneLabel}</p>
                      <p className="font-medium text-[#0B1F3A] mt-0.5">{techProfile.zoneCoverage}</p>
                      <p className="text-slate-600 mt-0.5">
                        {techProfile.experienceYears} {c.yrsExpSuffix}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{c.trackRecordLabel}</p>
                      <p className="font-mono-tabular font-semibold text-[#0B1F3A] mt-0.5">
                        {techProfile.sampleRating} / 5.0 · {techProfile.sampleJobsCompleted}{' '}
                        {c.jobsSuffix}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{c.samplePhoneLabel}</p>
                      <p className="font-mono-tabular font-medium text-[#0B1F3A] mt-0.5" dir="ltr">
                        {techProfile.samplePhone}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{c.simulatedProfileNote}</p>
                    </div>
                  </div>
                )}

                {/* Existing Submitted Review Display */}
                {booking.customerReview && !isReviewing && (
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        {Array.from({ length: booking.customerRating ?? 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 fill-[#EA580C] text-[#EA580C]"
                            aria-hidden="true"
                          />
                        ))}
                        <span className="font-semibold text-[#0B1F3A] ms-1">
                          {c.submittedReviewLabel}
                        </span>
                      </div>
                      <p className="text-slate-700">&ldquo;{booking.customerReview}&rdquo;</p>
                    </div>
                  </div>
                )}

                {/* Review Submission Form */}
                {isReviewing && (
                  <form
                    onSubmit={(e) => handleReviewSubmit(e, booking.id)}
                    className="p-4 rounded-xl bg-orange-50/50 border border-orange-200 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B1F3A]">
                        {c.rateTitlePrefix} {localizedService}
                      </span>
                      <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setDraftRating((prev) => ({ ...prev, [booking.id]: star }))
                            }
                            aria-label={`Rate ${star} out of 5`}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                currentRating >= star
                                  ? 'fill-[#EA580C] text-[#EA580C]'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {reviewError && (
                      <p role="alert" className="text-xs font-medium text-red-700">
                        {reviewError}
                      </p>
                    )}

                    <textarea
                      rows={2}
                      value={draftReview[booking.id] ?? ''}
                      onChange={(e) => {
                        setDraftReview((prev) => ({ ...prev, [booking.id]: e.target.value }));
                        if (reviewError) setReviewError('');
                      }}
                      placeholder={c.reviewPlaceholder}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                      >
                        {c.submitReviewBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewOpenId(null)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                      >
                        {t.bookingModal.cancelBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}

/* ============================================================================
   2. SERVICE PROFESSIONAL DASHBOARD
   ============================================================================ */
function ProfessionalDashboard({
  session,
  bookings,
  onUpdateBooking,
  onNotify,
}: {
  session: DemoSession;
  bookings: BookingRecord[];
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onNotify: (msg: string) => void;
}) {
  const { t } = useLanguage();
  const p = t.portal.proDash;

  const defaultTech =
    SAMPLE_TECHNICIANS.find((tech) => tech.name === session.displayName)?.name ??
    SAMPLE_TECHNICIANS[0].name;

  const [activeTechName, setActiveTechName] = useState(defaultTech);
  const [available, setAvailable] = useState(true);
  const [propertyFilter, setPropertyFilter] = useState<'All' | PropertyType>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const activeTech =
    SAMPLE_TECHNICIANS.find((tech) => tech.name === activeTechName) ?? SAMPLE_TECHNICIANS[0];

  const matchesProp = (b: BookingRecord) =>
    propertyFilter === 'All' || b.propertyType === propertyFilter;

  const availableRequests = bookings.filter(
    (b) =>
      matchesProp(b) &&
      !b.rejectedByTechnicians?.includes(activeTechName) &&
      ((b.status === 'Requested' && !b.assignedTechnician) ||
        (b.status === 'Assigned' && b.assignedTechnician === activeTechName))
  );

  const activeQueue = bookings.filter(
    (b) =>
      matchesProp(b) &&
      b.assignedTechnician === activeTechName &&
      (b.status === 'Assigned' || b.status === 'Accepted' || b.status === 'In Progress')
  );

  const completedJobs = bookings.filter(
    (b) =>
      matchesProp(b) &&
      b.assignedTechnician === activeTechName &&
      b.status === 'Completed'
  );

  const allCompletedForTech = bookings.filter(
    (b) => b.assignedTechnician === activeTechName && b.status === 'Completed'
  );
  const sampleEarnings = allCompletedForTech.reduce((sum, b) => sum + b.samplePriceInr, 0);

  const handleAcceptRequest = (bookingId: string) => {
    onUpdateBooking(bookingId, {
      assignedTechnician: activeTechName,
      status: 'Accepted',
    });
    onNotify(p.statusUpdatedToast);
  };

  const handleRejectRequest = (booking: BookingRecord) => {
    const nextRejected = Array.from(
      new Set([...(booking.rejectedByTechnicians ?? []), activeTechName])
    );
    onUpdateBooking(booking.id, {
      rejectedByTechnicians: nextRejected,
      assignedTechnician:
        booking.assignedTechnician === activeTechName ? null : booking.assignedTechnician,
      status: booking.assignedTechnician === activeTechName ? 'Requested' : booking.status,
    });
    onNotify(p.statusUpdatedToast);
  };

  const handleSaveNote = (bookingId: string) => {
    const draft = (noteDrafts[bookingId] ?? '').trim();
    if (!draft) return;
    onUpdateBooking(bookingId, { technicianNotes: draft });
    setNoteDrafts((prev) => ({ ...prev, [bookingId]: '' }));
    onNotify(p.noteSavedToast);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Professional Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-2xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
            <Wrench className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">{p.profileTag}</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mt-0.5">
              {activeTech.name}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {activeTech.specialty} · {activeTech.zoneCoverage} ·{' '}
              <span className="font-mono-tabular font-semibold text-[#0B1F3A]">
                {activeTech.sampleRating} ★
              </span>{' '}
              ({activeTech.sampleJobsCompleted} {p.sampleJobsSuffix})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label={p.profileTag}
            value={activeTechName}
            onChange={(e) => setActiveTechName(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
          >
            {SAMPLE_TECHNICIANS.map((tech) => (
              <option key={tech.id} value={tech.name}>
                {tech.name} — {tech.specialty}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAvailable((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              available
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {p.availabilityLabel} {available ? p.availableStatus : p.onBreakStatus}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">{p.kpiAvailable}</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#EA580C] mt-1">
              {availableRequests.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{p.kpiAvailableDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">{p.kpiActive}</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
              {activeQueue.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{p.kpiActiveDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1F3A] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">{p.kpiCompleted}</p>
            <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
              {allCompletedForTech.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{p.kpiCompletedDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">{p.kpiEarnings}</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
              {formatInr(sampleEarnings)}
            </p>
            <p className="text-xs text-slate-500 mt-1">{p.kpiEarningsDesc}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1F3A] flex items-center justify-center shrink-0">
            <IndianRupee className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Property Type Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[#0B1F3A]">{p.filterByPropLabel}</span>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {(['All', ...PROPERTY_TYPES.map((pt) => pt.type)] as ('All' | PropertyType)[]).map(
            (prop) => (
              <button
                key={prop}
                type="button"
                onClick={() => setPropertyFilter(prop)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  propertyFilter === prop
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {prop === 'All' ? t.bookingsSection.allTab : getTranslatedPropertyLabel(prop, t)}
              </button>
            )
          )}
        </div>
      </div>

      {/* Section A: Available Demo Job Requests (Accept / Reject) */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          {p.availableSectionTitle}
        </h2>
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
          {availableRequests.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">{p.noAvailableMsg}</div>
          ) : (
            availableRequests.map((req) => {
              const localizedService = getServiceTranslation(
                req.serviceId,
                req.serviceName,
                '',
                '',
                t
              ).name;
              return (
                <div
                  key={req.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                        {req.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#EA580C]">
                        {getTranslatedPropertyLabel(req.propertyType, t)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular" dir="ltr">
                        {req.preferredDate} ({req.preferredTime})
                      </span>
                      <span aria-hidden="true">·</span>
                      <StatusLabel status={req.status} compact />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                      {localizedService} — {req.customerName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        <span className="font-mono-tabular" dir="ltr">
                          {req.contactNumber}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        <span>{req.address}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 pt-0.5">{req.problemDescription}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span className="font-mono-tabular text-sm font-bold text-[#0B1F3A] me-2">
                      {formatInr(req.samplePriceInr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAcceptRequest(req.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] rounded-lg transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{p.acceptBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectRequest(req)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{p.rejectBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Section B: Active Work Queue & Status Management */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">{p.activeSectionTitle}</h2>
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
          {activeQueue.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">{p.noActiveMsg}</div>
          ) : (
            activeQueue.map((job) => {
              const localizedService = getServiceTranslation(
                job.serviceId,
                job.serviceName,
                '',
                '',
                t
              ).name;
              return (
                <div key={job.id} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                          {job.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#EA580C]">
                          {getTranslatedPropertyLabel(job.propertyType, t)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular" dir="ltr">
                          {job.preferredDate} · {job.preferredTime}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                        {localizedService} — {job.customerName}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {p.phonePrefix}{' '}
                        <span className="font-mono-tabular" dir="ltr">
                          {job.contactNumber}
                        </span>{' '}
                        · {job.address}
                      </p>
                      {job.addressDetails && (
                        <p className="text-[11px] text-slate-500">
                          {t.propertyTypes[job.propertyType].primaryLabel}:{' '}
                          {job.addressDetails.primaryValue} |{' '}
                          {t.propertyTypes[job.propertyType].secondaryLabel}:{' '}
                          {job.addressDetails.secondaryValue}
                        </p>
                      )}
                      <p className="text-xs text-slate-700">{job.problemDescription}</p>
                      <div className="pt-2 max-w-xl">
                        <BookingProgressBar status={job.status} />
                      </div>
                    </div>

                    {/* Direct Status Selector + Step Buttons */}
                    <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <StatusLabel status={job.status} />
                        <select
                          aria-label={`Change job status for ${job.id}`}
                          value={job.status}
                          onChange={(e) => {
                            onUpdateBooking(job.id, {
                              status: e.target.value as BookingStatus,
                            });
                            onNotify(p.statusUpdatedToast);
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-[#0B1F3A]"
                        >
                          <option value="Assigned">{getTranslatedStatus('Assigned', t)}</option>
                          <option value="Accepted">{getTranslatedStatus('Accepted', t)}</option>
                          <option value="In Progress">
                            {getTranslatedStatus('In Progress', t)}
                          </option>
                          <option value="Completed">{getTranslatedStatus('Completed', t)}</option>
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {job.status === 'Assigned' && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBooking(job.id, { status: 'Accepted' });
                              onNotify(p.statusUpdatedToast);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#132D52] rounded-lg cursor-pointer"
                          >
                            {p.markAcceptedBtn}
                          </button>
                        )}
                        {(job.status === 'Assigned' || job.status === 'Accepted') && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBooking(job.id, { status: 'In Progress' });
                              onNotify(p.statusUpdatedToast);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                          >
                            {p.startWorkBtn}
                          </button>
                        )}
                        {job.status === 'In Progress' && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBooking(job.id, { status: 'Completed' });
                              onNotify(p.statusUpdatedToast);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                          >
                            {p.markCompletedBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Visit Note Input */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-100">
                    <input
                      type="text"
                      placeholder={job.technicianNotes || p.notePlaceholder}
                      value={noteDrafts[job.id] ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [job.id]: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNote(job.id)}
                      className="px-4 py-2 text-xs font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {p.saveNoteBtn}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Section C: Completed Jobs & Sample Earnings */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            {p.completedSectionTitle}
          </h2>
          <span className="font-mono-tabular text-xs font-bold text-emerald-700">
            {p.totalEarningsPrefix} {formatInr(sampleEarnings)}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
          {completedJobs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">{p.noCompletedMsg}</div>
          ) : (
            completedJobs.map((job) => {
              const localizedService = getServiceTranslation(
                job.serviceId,
                job.serviceName,
                '',
                '',
                t
              ).name;
              return (
                <div
                  key={job.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                        {job.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getTranslatedPropertyLabel(job.propertyType, t)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular" dir="ltr">
                        {job.preferredDate}
                      </span>
                    </div>
                    <p className="font-semibold text-sm text-[#0B1F3A] mt-0.5">
                      {localizedService} — {job.customerName}
                    </p>
                    {job.customerReview && (
                      <p className="text-xs text-slate-600 mt-1">
                        {p.customerReviewPrefix} ({job.customerRating}/5): &ldquo;
                        {job.customerReview}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="sm:text-end shrink-0">
                    <StatusLabel status={job.status} compact />
                    <p className="font-mono-tabular text-sm font-bold text-[#0B1F3A] mt-1">
                      +{formatInr(job.samplePriceInr)} {p.sampleTag}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================================
   3. ADMINISTRATOR DASHBOARD (SaaS Sidebar + Analytics Workspace)
   ============================================================================ */
type AdminTab = 'overview' | 'bookings' | 'directory' | 'reviews_support' | 'catalog';

const CATEGORY_LIST: ServiceCategory[] = [
  'Cooling & Appliances',
  'Electrical & Plumbing',
  'Tech & Gadgets',
  'Home & Carpentry',
];

function AdminDashboard({
  session,
  bookings,
  services,
  supportRequests,
  onUpdateBooking,
  onUpdateService,
  onUpdateSupportStatus,
}: {
  session: DemoSession;
  bookings: BookingRecord[];
  services: ServiceItem[];
  supportRequests: SupportRequest[];
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onUpdateService: (serviceId: string, patch: Partial<ServiceItem>) => void;
  onUpdateSupportStatus: (supportId: string, status: 'Open' | 'Resolved') => void;
}) {
  const { t } = useLanguage();
  const a = t.portal.adminDash;

  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [propertyFilter, setPropertyFilter] = useState<'All' | PropertyType>('All');

  const customerMap = new Map<
    string,
    {
      name: string;
      phone: string;
      area: string;
      property: PropertyType;
      bookingCount: number;
    }
  >();
  for (const c of SAMPLE_CUSTOMERS) {
    customerMap.set(c.phone, {
      name: c.name,
      phone: c.phone,
      area: c.cityArea,
      property: c.primaryProperty,
      bookingCount: 0,
    });
  }
  for (const b of bookings) {
    const existing = customerMap.get(b.contactNumber);
    if (existing) {
      existing.bookingCount += 1;
    } else {
      customerMap.set(b.contactNumber, {
        name: b.customerName,
        phone: b.contactNumber,
        area: b.address,
        property: b.propertyType,
        bookingCount: 1,
      });
    }
  }
  const allCustomers = Array.from(customerMap.values());

  const activeBookings = bookings.filter(
    (b) =>
      b.status === 'Requested' ||
      b.status === 'Assigned' ||
      b.status === 'Accepted' ||
      b.status === 'In Progress'
  );
  const completedBookings = bookings.filter((b) => b.status === 'Completed');
  const reviewedBookings = bookings.filter(
    (b) => typeof b.customerRating === 'number' || Boolean(b.customerReview)
  );
  const openSupportCount = supportRequests.filter((s) => s.status === 'Open').length;

  const statusCounts: { key: BookingStatus; count: number; color: string }[] = [
    {
      key: 'Requested',
      count: bookings.filter((b) => b.status === 'Requested').length,
      color: 'bg-amber-600',
    },
    {
      key: 'Assigned',
      count: bookings.filter((b) => b.status === 'Assigned').length,
      color: 'bg-[#0B1F3A]',
    },
    {
      key: 'Accepted',
      count: bookings.filter((b) => b.status === 'Accepted').length,
      color: 'bg-sky-700',
    },
    {
      key: 'In Progress',
      count: bookings.filter((b) => b.status === 'In Progress').length,
      color: 'bg-[#EA580C]',
    },
    {
      key: 'Completed',
      count: bookings.filter((b) => b.status === 'Completed').length,
      color: 'bg-emerald-700',
    },
    {
      key: 'Cancelled',
      count: bookings.filter((b) => b.status === 'Cancelled').length,
      color: 'bg-red-700',
    },
  ];
  const maxStatusCount = Math.max(1, ...statusCounts.map((s) => s.count));

  const propertyCounts = PROPERTY_TYPES.map((p) => ({
    type: p.type,
    count: bookings.filter((b) => b.propertyType === p.type).length,
  }));
  const maxPropertyCount = Math.max(1, ...propertyCounts.map((p) => p.count));

  const categoryStats = CATEGORY_LIST.map((cat) => {
    const items = services.filter((s) => s.category === cat);
    const activeItems = items.filter((s) => s.available);
    const avgRate = items.length
      ? Math.round(items.reduce((sum, s) => sum + s.samplePriceInr, 0) / items.length)
      : 0;
    return {
      category: cat,
      total: items.length,
      activeCount: activeItems.length,
      avgRate,
    };
  });
  const maxAvgRate = Math.max(1, ...categoryStats.map((c) => c.avgRate));

  const filteredBookings = bookings.filter((b) => {
    const okStatus = statusFilter === 'All' || b.status === statusFilter;
    const okProp = propertyFilter === 'All' || b.propertyType === propertyFilter;
    return okStatus && okProp;
  });

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: a.tabs.overview, icon: BarChart3 },
    { id: 'bookings', label: a.tabs.bookings, icon: ClipboardList },
    { id: 'directory', label: a.tabs.directory, icon: Users },
    {
      id: 'reviews_support',
      label: `${a.tabs.reviewsSupport} (${openSupportCount})`,
      icon: MessageSquare,
    },
    { id: 'catalog', label: a.tabs.catalog, icon: Briefcase },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Top SaaS Console Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-xs font-semibold text-[#EA580C]">
            {a.consoleTagPrefix} {session.displayName}
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A] mt-0.5">
            {a.title}
          </h1>
        </div>
        <div className="text-xs text-slate-500 font-mono-tabular">
          {bookings.length} {a.kpiTotalBookings} · {openSupportCount} {a.openSupportPrefix.replace(':', '')}
        </div>
      </div>

      {/* SaaS Workspace Layout: Left Sidebar (Desktop) + Main Viewport */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar / Mobile Horizontal Rail */}
        <aside className="w-full lg:w-60 shrink-0">
          <nav
            role="tablist"
            aria-label={a.title}
            className="bg-white border border-slate-200 rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto shadow-2xs"
          >
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setAdminTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer text-start ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                  }`}
                >
                  <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Content */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* 5 Core Admin KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs text-slate-500">{a.kpiCustomers}</p>
              <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
                {allCustomers.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{a.kpiCustomersDesc}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs text-slate-500">{a.kpiPros}</p>
              <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
                {SAMPLE_TECHNICIANS.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{a.kpiProsDesc}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs text-slate-500">{a.kpiTotalBookings}</p>
              <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
                {bookings.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{a.kpiTotalBookingsDesc}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs text-slate-500">{a.kpiActiveBookings}</p>
              <p className="font-mono-tabular text-2xl font-bold text-[#EA580C] mt-1">
                {activeBookings.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{a.kpiActiveBookingsDesc}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 col-span-2 sm:col-span-1">
              <p className="text-xs text-slate-500">{a.kpiCompletedBookings}</p>
              <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
                {completedBookings.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {reviewedBookings.length} {a.kpiReviewedSuffix}
              </p>
            </div>
          </div>

          {/* TAB 1: OVERVIEW & SIMPLE CHARTS */}
          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Chart 1: Bookings by Status */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
                  <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                    {a.chartStatusTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 mb-5">{a.chartStatusDesc}</p>
                  <div className="space-y-3.5">
                    {statusCounts.map((item) => {
                      const pct = Math.round((item.count / maxStatusCount) * 100);
                      return (
                        <div key={item.key} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#0B1F3A]">
                              {getTranslatedStatus(item.key, t)}
                            </span>
                            <span className="font-mono-tabular font-semibold text-[#0B1F3A]">
                              {item.count}
                            </span>
                          </div>
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${item.color} rounded-full transition-all duration-300`}
                              style={{ width: `${item.count === 0 ? 0 : Math.max(8, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Chart 2: Bookings by Property Type */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                      {a.chartPropertyTitle}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 mb-5">{a.chartPropertyDesc}</p>
                    <div className="space-y-4">
                      {propertyCounts.map((item) => {
                        const pct = Math.round((item.count / maxPropertyCount) * 100);
                        const share = bookings.length
                          ? Math.round((item.count / bookings.length) * 100)
                          : 0;
                        return (
                          <div key={item.type} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-[#0B1F3A]">
                                {getTranslatedPropertyLabel(item.type, t)}
                              </span>
                              <span className="font-mono-tabular text-slate-600">
                                <strong className="text-[#0B1F3A]">{item.count}</strong> ({share}%)
                              </span>
                            </div>
                            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#EA580C] rounded-full transition-all duration-300"
                                style={{ width: `${item.count === 0 ? 0 : Math.max(8, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      {a.openSupportPrefix} <strong className="font-mono-tabular text-[#0B1F3A]">{openSupportCount}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdminTab('bookings')}
                      className="font-semibold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      {a.goToBookingsLink}
                    </button>
                  </div>
                </div>
              </div>

              {/* Chart 3: Catalog Category Mix & Average INR */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                      {a.chartCategoryTitle}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">{a.chartCategoryDesc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminTab('catalog')}
                    className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer self-start sm:self-auto"
                  >
                    {a.tabs.catalog}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {categoryStats.map((stat) => {
                    const pct = Math.round((stat.avgRate / maxAvgRate) * 100);
                    return (
                      <div
                        key={stat.category}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                      >
                        <p className="text-xs font-semibold text-[#0B1F3A] truncate">
                          {getTranslatedCategory(stat.category, t)}
                        </p>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono-tabular text-lg font-bold text-[#0B1F3A]">
                            {formatInr(stat.avgRate)}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-slate-500">
                            {stat.activeCount}/{stat.total} {a.activeBtn}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0B1F3A] rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(12, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE DEMO BOOKINGS */}
          {adminTab === 'bookings' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-sm font-bold text-[#0B1F3A]">
                  {a.manageBookingsTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={a.allPropertiesOpt}
                    value={propertyFilter}
                    onChange={(e) => setPropertyFilter(e.target.value as 'All' | PropertyType)}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1F3A]"
                  >
                    <option value="All">{a.allPropertiesOpt}</option>
                    {PROPERTY_TYPES.map((p) => (
                      <option key={p.type} value={p.type}>
                        {getTranslatedPropertyLabel(p.type, t)}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={a.allStatusesOpt}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1F3A]"
                  >
                    <option value="All">{a.allStatusesOpt}</option>
                    <option value="Requested">{getTranslatedStatus('Requested', t)}</option>
                    <option value="Assigned">{getTranslatedStatus('Assigned', t)}</option>
                    <option value="Accepted">{getTranslatedStatus('Accepted', t)}</option>
                    <option value="In Progress">{getTranslatedStatus('In Progress', t)}</option>
                    <option value="Completed">{getTranslatedStatus('Completed', t)}</option>
                    <option value="Cancelled">{getTranslatedStatus('Cancelled', t)}</option>
                  </select>

                  {(statusFilter !== 'All' || propertyFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('All');
                        setPropertyFilter('All');
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#EA580C] hover:underline cursor-pointer"
                    >
                      {a.clearFiltersBtn}
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold">
                      <th className="py-3 px-4 text-start">{a.tableHeaders.id}</th>
                      <th className="py-3 px-4 text-start">{a.tableHeaders.serviceProp}</th>
                      <th className="py-3 px-4 text-start">{a.tableHeaders.customer}</th>
                      <th className="py-3 px-4 text-start">{a.tableHeaders.schedule}</th>
                      <th className="py-3 px-4 text-start">{a.tableHeaders.sampleInr}</th>
                      <th className="py-3 px-4 text-start">{a.tableHeaders.assignPro}</th>
                      <th className="py-3 px-4 text-start">{a.tableHeaders.updateStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center text-slate-500 space-y-2">
                          <p>{a.noBookingsMatch}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setStatusFilter('All');
                              setPropertyFilter('All');
                            }}
                            className="mt-2 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg cursor-pointer"
                          >
                            {a.clearFiltersBtn}
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => {
                        const localizedService = getServiceTranslation(
                          booking.serviceId,
                          booking.serviceName,
                          '',
                          '',
                          t
                        ).name;
                        return (
                          <tr key={booking.id} className="hover:bg-slate-50/70 transition-colors">
                            <td
                              className="py-3 px-4 font-mono-tabular font-semibold text-[#0B1F3A] whitespace-nowrap"
                              dir="ltr"
                            >
                              {booking.id}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#0B1F3A]">{localizedService}</p>
                              <p className="text-slate-500">
                                {getTranslatedPropertyLabel(booking.propertyType, t)}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <p className="text-[#0B1F3A]">{booking.customerName}</p>
                              <p className="font-mono-tabular text-slate-500" dir="ltr">
                                {booking.contactNumber}
                              </p>
                            </td>
                            <td
                              className="py-3 px-4 font-mono-tabular whitespace-nowrap text-slate-700"
                              dir="ltr"
                            >
                              {booking.preferredDate}
                              <div className="text-[11px] text-slate-500">{booking.preferredTime}</div>
                            </td>
                            <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0B1F3A]">
                              {formatInr(booking.samplePriceInr)}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                aria-label={`${a.tableHeaders.assignPro} ${booking.id}`}
                                value={booking.assignedTechnician || ''}
                                onChange={(e) => {
                                  const tech = e.target.value || null;
                                  onUpdateBooking(booking.id, {
                                    assignedTechnician: tech,
                                    status:
                                      tech && booking.status === 'Requested'
                                        ? 'Assigned'
                                        : booking.status,
                                  });
                                }}
                                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-[#0B1F3A]"
                              >
                                <option value="">{a.unassignedOpt}</option>
                                {SAMPLE_TECHNICIANS.map((tech) => (
                                  <option key={tech.id} value={tech.name}>
                                    {tech.name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                aria-label={`${a.tableHeaders.updateStatus} ${booking.id}`}
                                value={booking.status}
                                onChange={(e) =>
                                  onUpdateBooking(booking.id, {
                                    status: e.target.value as BookingStatus,
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-[#0B1F3A]"
                              >
                                <option value="Requested">{getTranslatedStatus('Requested', t)}</option>
                                <option value="Assigned">{getTranslatedStatus('Assigned', t)}</option>
                                <option value="Accepted">{getTranslatedStatus('Accepted', t)}</option>
                                <option value="In Progress">
                                  {getTranslatedStatus('In Progress', t)}
                                </option>
                                <option value="Completed">{getTranslatedStatus('Completed', t)}</option>
                                <option value="Cancelled">{getTranslatedStatus('Cancelled', t)}</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: PROFESSIONALS & CUSTOMERS DIRECTORY */}
          {adminTab === 'directory' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-4 sm:p-5 border-b border-slate-200">
                  <h2 className="font-display text-sm font-bold text-[#0B1F3A]">{a.prosDirTitle}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{a.prosDirDesc}</p>
                </div>
                <div className="divide-y divide-slate-200">
                  {SAMPLE_TECHNICIANS.map((tech) => {
                    const techActive = bookings.filter(
                      (b) =>
                        b.assignedTechnician === tech.name &&
                        b.status !== 'Completed' &&
                        b.status !== 'Cancelled'
                    ).length;
                    const techCompleted = bookings.filter(
                      (b) => b.assignedTechnician === tech.name && b.status === 'Completed'
                    ).length;
                    return (
                      <div key={tech.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <p className="font-bold text-[#0B1F3A]">{tech.name}</p>
                          <p className="text-slate-600 mt-0.5">{tech.specialty}</p>
                          <p className="text-slate-500 mt-0.5">{tech.zoneCoverage}</p>
                        </div>
                        <div className="text-end shrink-0">
                          <p className="font-mono-tabular font-semibold text-[#0B1F3A]">
                            {tech.sampleRating} ★ · {techActive} {a.activeSuffix}
                          </p>
                          <p className="font-mono-tabular text-slate-500 mt-0.5">
                            {techCompleted} {a.doneSuffix}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-4 sm:p-5 border-b border-slate-200">
                  <h2 className="font-display text-sm font-bold text-[#0B1F3A]">{a.custDirTitle}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{a.custDirDesc}</p>
                </div>
                <div className="divide-y divide-slate-200">
                  {allCustomers.map((cust) => (
                    <div
                      key={cust.phone}
                      className="p-4 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#0B1F3A]">{cust.name}</p>
                        <p className="font-mono-tabular text-slate-600 mt-0.5" dir="ltr">
                          {cust.phone}
                        </p>
                        <p className="text-slate-500 mt-0.5">{cust.area}</p>
                      </div>
                      <div className="text-end shrink-0">
                        <span className="font-medium text-[#EA580C]">
                          {getTranslatedPropertyLabel(cust.property, t)}
                        </span>
                        <p className="font-mono-tabular text-slate-600 mt-0.5">
                          {cust.bookingCount}{' '}
                          {cust.bookingCount === 1 ? a.bookingSingular : a.bookingPlural}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: REVIEWS & SUPPORT REQUESTS */}
          {adminTab === 'reviews_support' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-4 sm:p-5 border-b border-slate-200">
                  <h2 className="font-display text-sm font-bold text-[#0B1F3A]">
                    {a.reviewsTitle} ({reviewedBookings.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{a.reviewsDesc}</p>
                </div>
                <div className="divide-y divide-slate-200">
                  {reviewedBookings.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">{a.noReviewsMsg}</div>
                  ) : (
                    reviewedBookings.map((b) => {
                      const localizedService = getServiceTranslation(
                        b.serviceId,
                        b.serviceName,
                        '',
                        '',
                        t
                      ).name;
                      return (
                        <div key={b.id} className="p-4 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono-tabular font-semibold text-[#0B1F3A]"
                              dir="ltr"
                            >
                              {b.id}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: b.customerRating ?? 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-3.5 h-3.5 fill-[#EA580C] text-[#EA580C]"
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>
                          <p className="font-semibold text-[#0B1F3A]">
                            {localizedService} · {b.customerName}
                          </p>
                          <p className="text-slate-600">
                            {a.technicianPrefix} {b.assignedTechnician || a.unassignedOpt}
                          </p>
                          <p className="text-slate-700">
                            {b.customerReview ? `"${b.customerReview}"` : a.ratedNoComment}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-4 sm:p-5 border-b border-slate-200">
                  <h2 className="font-display text-sm font-bold text-[#0B1F3A]">
                    {a.supportTitle} ({supportRequests.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{a.supportDesc}</p>
                </div>
                <div className="divide-y divide-slate-200">
                  {supportRequests.map((req) => (
                    <div key={req.id} className="p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span
                            className="font-mono-tabular font-semibold text-[#0B1F3A]"
                            dir="ltr"
                          >
                            {req.id}
                          </span>{' '}
                          <span className="text-slate-500">· {req.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSupportStatus(
                              req.id,
                              req.status === 'Open' ? 'Resolved' : 'Open'
                            )
                          }
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded border cursor-pointer transition-colors ${
                            req.status === 'Open'
                              ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {req.status === 'Open' ? a.markResolvedBtn : a.reopenBtn}
                        </button>
                      </div>
                      <p className="text-slate-500" dir="ltr">
                        {req.email}
                      </p>
                      <p className="text-slate-700 leading-relaxed">{req.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CATALOG & SAMPLE INR RATES */}
          {adminTab === 'catalog' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <div className="p-4 sm:p-5 border-b border-slate-200">
                <h2 className="font-display text-sm font-bold text-[#0B1F3A]">{a.catalogTitle}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{a.catalogDesc}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold">
                      <th className="py-3 px-4 text-start">{a.catalogHeaders.service}</th>
                      <th className="py-3 px-4 text-start">{a.catalogHeaders.category}</th>
                      <th className="py-3 px-4 text-start">{a.catalogHeaders.price}</th>
                      <th className="py-3 px-4 text-start">{a.catalogHeaders.duration}</th>
                      <th className="py-3 px-4 text-start">{a.catalogHeaders.availability}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {services.map((service) => {
                      const loc = getServiceTranslation(
                        service.id,
                        service.name,
                        service.description,
                        service.durationLabel,
                        t
                      );
                      return (
                        <tr key={service.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-semibold text-[#0B1F3A]">{loc.name}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {getTranslatedCategory(service.category, t)}
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="number"
                              min={99}
                              step={50}
                              aria-label={`${a.catalogHeaders.price} ${loc.name}`}
                              value={service.samplePriceInr}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                if (!Number.isNaN(val) && val >= 50) {
                                  onUpdateService(service.id, { samplePriceInr: val });
                                }
                              }}
                              className="w-24 px-2.5 py-1 font-mono-tabular bg-white border border-slate-300 rounded-md text-[#0B1F3A]"
                            />
                          </td>
                          <td className="py-3 px-4 font-mono-tabular text-slate-600">
                            {loc.durationLabel}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateService(service.id, { available: !service.available })
                              }
                              className={`px-3 py-1 rounded-md font-medium border cursor-pointer transition-colors ${
                                service.available
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-300'
                              }`}
                            >
                              {service.available ? a.activeBtn : a.pausedBtn}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
