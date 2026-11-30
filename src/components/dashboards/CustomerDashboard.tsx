import {
  Activity,
  Archive,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Send,
  Star,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useState } from 'react';
import { SAMPLE_TECHNICIANS, formatInr } from '../../data/sanadData';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedCategory,
  getTranslatedPropertyLabel,
} from '../../i18n/translations';
import {
  canCustomerCancelBooking,
  canCustomerReviewBooking,
  isBookingOwnedByCustomer,
} from '../../services/rbac';
import {
  AuthSession,
  BookingRecord,
  ServiceItem,
  SupportRequest,
} from '../../types/sanad';
import { ServiceIcon } from '../ServiceIcon';
import { BookingProgressBar, StatusLabel } from '../StatusLabel';

type CustomerTab =
  | 'overview'
  | 'book'
  | 'bookings'
  | 'tracking'
  | 'history'
  | 'reviews_support'
  | 'profile';

interface CustomerDashboardProps {
  currentUser: AuthSession;
  bookings: BookingRecord[];
  services: ServiceItem[];
  supportRequests: SupportRequest[];
  onOpenBooking: (serviceId?: string) => void;
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onSubmitSupportRequest: (payload: { name: string; email: string; message: string }) => void;
  onLogout: () => void;
  onNotify: (msg: string) => void;
}

export function CustomerDashboard({
  currentUser,
  bookings,
  services,
  supportRequests,
  onOpenBooking,
  onUpdateBooking,
  onSubmitSupportRequest,
  onLogout,
  onNotify,
}: CustomerDashboardProps) {
  const { t } = useLanguage();
  const c = t.portal.customerDash;

  const [activeTab, setActiveTab] = useState<CustomerTab>('overview');
  const [bookingFilter, setBookingFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>(
    'all'
  );
  const [openTechCardId, setOpenTechCardId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [reviewOpenId, setReviewOpenId] = useState<string | null>(null);
  const [draftRating, setDraftRating] = useState<Record<string, number>>({});
  const [draftReview, setDraftReview] = useState<Record<string, string>>({});
  const [reviewError, setReviewError] = useState<string>('');

  // Support ticket state inside Reviews & Support tab
  const [supportMsg, setSupportMsg] = useState('');
  const [supportError, setSupportError] = useState('');

  // RBAC: Customer only views their own bookings
  const ownBookings = bookings.filter((b) => isBookingOwnedByCustomer(currentUser, b));

  const activeBookings = ownBookings.filter(
    (b) =>
      b.status === 'Requested' ||
      b.status === 'Assigned' ||
      b.status === 'Accepted' ||
      b.status === 'In Progress'
  );
  const completedBookings = ownBookings.filter((b) => b.status === 'Completed');
  const historyBookings = ownBookings.filter(
    (b) => b.status === 'Completed' || b.status === 'Cancelled'
  );

  const filteredBookings = ownBookings.filter((b) => {
    if (bookingFilter === 'active') {
      return (
        b.status === 'Requested' ||
        b.status === 'Assigned' ||
        b.status === 'Accepted' ||
        b.status === 'In Progress'
      );
    }
    if (bookingFilter === 'completed') return b.status === 'Completed';
    if (bookingFilter === 'cancelled') return b.status === 'Cancelled';
    return true;
  });

  const ownSupportTickets = supportRequests.filter(
    (s) =>
      s.email.toLowerCase() === currentUser.email.toLowerCase() ||
      s.name.toLowerCase() === currentUser.fullName.toLowerCase()
  );

  const handleReviewSubmit = (e: FormEvent, booking: BookingRecord) => {
    e.preventDefault();
    if (!canCustomerReviewBooking(currentUser, booking)) return;
    setReviewError('');
    const rating = draftRating[booking.id] ?? 5;
    const text = (draftReview[booking.id] ?? '').trim();
    if (text.length < 5) {
      setReviewError(c.reviewError);
      return;
    }
    onUpdateBooking(booking.id, {
      customerRating: rating,
      customerReview: text,
      reviewedAt: new Date().toISOString(),
    });
    setReviewOpenId(null);
    onNotify(c.reviewSavedToast);
  };

  const handleSupportSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSupportError('');
    if (supportMsg.trim().length < 6) {
      setSupportError(t.contactAndFooter.errMessage);
      return;
    }
    onSubmitSupportRequest({
      name: currentUser.fullName,
      email: currentUser.email,
      message: supportMsg.trim(),
    });
    setSupportMsg('');
    onNotify(c.supportSentToast);
  };

  const navItems: { id: CustomerTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: c.sidebarTabs.overview, icon: LayoutDashboard },
    { id: 'book', label: c.sidebarTabs.book, icon: CalendarPlus },
    {
      id: 'bookings',
      label: `${c.sidebarTabs.bookings} (${ownBookings.length})`,
      icon: ClipboardList,
    },
    {
      id: 'tracking',
      label: `${c.sidebarTabs.tracking} (${activeBookings.length})`,
      icon: MapPin,
    },
    {
      id: 'history',
      label: `${c.sidebarTabs.history} (${historyBookings.length})`,
      icon: Archive,
    },
    { id: 'reviews_support', label: c.sidebarTabs.reviewsSupport, icon: MessageSquare },
    { id: 'profile', label: c.sidebarTabs.profile, icon: User },
  ];

  const renderBookingCard = (booking: BookingRecord) => {
    const techProfile = booking.assignedTechnician
      ? SAMPLE_TECHNICIANS.find((tech) => tech.name === booking.assignedTechnician)
      : null;
    const isTechOpen = openTechCardId === booking.id;
    const isEligibleToCancel = canCustomerCancelBooking(currentUser, booking);
    const isEligibleToReview = canCustomerReviewBooking(currentUser, booking);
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
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">{localizedService}</h3>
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

            {isEligibleToReview && (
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
                    if (!canCustomerCancelBooking(currentUser, booking)) return;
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
                {techProfile.sampleRating} / 5.0 · {techProfile.sampleJobsCompleted} {c.jobsSuffix}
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
            onSubmit={(e) => handleReviewSubmit(e, booking)}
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
                    onClick={() => setDraftRating((prev) => ({ ...prev, [booking.id]: star }))}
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
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Customer Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
            <User className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">
              {c.profileTag} · {t.auth.demoPrototypeLabel}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A] mt-0.5">
              {c.welcomePrefix} {currentUser.fullName}
            </h1>
            <p className="text-xs text-slate-600 mt-1" dir="ltr">
              {currentUser.email} · +91 {currentUser.phone}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenBooking()}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg shadow-2xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
        >
          {c.bookNewBtn}
        </button>
      </div>

      {/* SaaS Sidebar + Main Viewport */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 space-y-3">
          <nav
            role="tablist"
            aria-label={t.portal.roles.customer.title}
            className="bg-white border border-slate-200 rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto shadow-2xs"
          >
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(item.id)}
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

          <button
            type="button"
            onClick={onLogout}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.auth.logoutBtn}</span>
          </button>
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* KPI Row shown on overview */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{c.kpiTotal}</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
                      {ownBookings.length}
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

              {/* Overview Quick Access Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                    {c.bookSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{c.bookSectionDesc}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenBooking()}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                    >
                      {c.openBookingFormBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('book')}
                      className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      {t.nav.services}
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                    {c.trackingTitle}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{c.trackingDesc}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('tracking')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#132D52] rounded-lg cursor-pointer"
                    >
                      {c.sidebarTabs.tracking} ({activeBookings.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('reviews_support')}
                      className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      {c.sidebarTabs.reviewsSupport}
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Bookings Snapshot */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {c.historyTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
                  >
                    {c.sidebarTabs.bookings}
                  </button>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
                  {ownBookings.length === 0 ? (
                    <div className="p-10 text-center space-y-3">
                      <p className="text-sm text-slate-600">{c.emptyMsg}</p>
                      <button
                        type="button"
                        onClick={() => onOpenBooking()}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                      >
                        {c.bookNewBtn}
                      </button>
                    </div>
                  ) : (
                    ownBookings.slice(0, 3).map(renderBookingCard)
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: BOOK A SERVICE */}
          {activeTab === 'book' && (
            <div className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {c.bookSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 max-w-2xl">{c.bookSectionDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {c.openBookingFormBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {services
                  .filter((s) => s.available)
                  .map((service) => {
                    const loc = getServiceTranslation(
                      service.id,
                      service.name,
                      service.description,
                      service.durationLabel,
                      t
                    );
                    return (
                      <div
                        key={service.id}
                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#0B1F3A]/40 transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="w-9 h-9 rounded-lg bg-[#0B1F3A]/5 text-[#0B1F3A] flex items-center justify-center">
                              <ServiceIcon iconKey={service.icon} className="w-4 h-4" />
                            </div>
                            <span className="text-[11px] text-slate-500">
                              {getTranslatedCategory(service.category, t)}
                            </span>
                          </div>
                          <h3 className="font-display text-sm font-bold text-[#0B1F3A] mt-3">
                            {loc.name}
                          </h3>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                            {loc.description}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular text-sm font-bold text-[#0B1F3A]">
                              {formatInr(service.samplePriceInr)}
                            </p>
                            <p className="text-[11px] text-slate-500">{loc.durationLabel}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenBooking(service.id)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            {t.servicesSection.bookNow}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TAB 3: MY BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {c.sidebarTabs.bookings}
                </h2>
                <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
                  {(['all', 'active', 'completed', 'cancelled'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setBookingFilter(tab)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        bookingFilter === tab
                          ? 'bg-[#0B1F3A] text-white'
                          : 'text-slate-600 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {c.tabs[tab]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
                {filteredBookings.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <ClipboardList className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm text-slate-600">{c.emptyMsg}</p>
                    <button
                      type="button"
                      onClick={() => onOpenBooking()}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
                    >
                      {c.bookNewBtn}
                    </button>
                  </div>
                ) : (
                  filteredBookings.map(renderBookingCard)
                )}
              </div>
            </div>
          )}

          {/* TAB 4: BOOKING STATUS TRACKING */}
          {activeTab === 'tracking' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">{c.trackingTitle}</h2>
                <p className="text-xs text-slate-600 mt-0.5">{c.trackingDesc}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
                {activeBookings.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600">{c.trackingEmptyMsg}</p>
                    <button
                      type="button"
                      onClick={() => onOpenBooking()}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                    >
                      {c.bookNewBtn}
                    </button>
                  </div>
                ) : (
                  activeBookings.map(renderBookingCard)
                )}
              </div>
            </div>
          )}

          {/* TAB 5: BOOKING HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {c.historySectionTitle}
                </h2>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
                {historyBookings.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-600">{c.historyEmptyMsg}</div>
                ) : (
                  historyBookings.map(renderBookingCard)
                )}
              </div>
            </div>
          )}

          {/* TAB 6: REVIEWS & SUPPORT */}
          {activeTab === 'reviews_support' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Completed Bookings for Review */}
              <div className="xl:col-span-7 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {c.reviewsSectionTitle}
                </h2>
                <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-2xs">
                  {completedBookings.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      {c.reviewsEmptyMsg}
                    </div>
                  ) : (
                    completedBookings.map(renderBookingCard)
                  )}
                </div>
              </div>

              {/* Support Request Form & Own Tickets */}
              <div className="xl:col-span-5 space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                      {c.supportSectionTitle}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">{c.supportSectionDesc}</p>
                  </div>

                  <form onSubmit={handleSupportSubmit} noValidate className="space-y-3">
                    {supportError && (
                      <p
                        role="alert"
                        className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
                      >
                        {supportError}
                      </p>
                    )}
                    <textarea
                      rows={3}
                      value={supportMsg}
                      onChange={(e) => {
                        setSupportMsg(e.target.value);
                        if (supportError) setSupportError('');
                      }}
                      placeholder={c.supportMsgPlaceholder}
                      className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{c.supportSendBtn}</span>
                    </button>
                  </form>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                  <div className="p-4 border-b border-slate-200">
                    <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                      {c.mySupportTicketsTitle} ({ownSupportTickets.length})
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {ownSupportTickets.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        {c.noSupportTicketsMsg}
                      </div>
                    ) : (
                      ownSupportTickets.map((req) => (
                        <div key={req.id} className="p-4 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono-tabular font-semibold text-[#0B1F3A]"
                              dir="ltr"
                            >
                              {req.id}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                req.status === 'Open'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{req.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: CUSTOMER PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xs">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {c.profileSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">{c.profileSectionDesc}</p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  {t.auth.demoPrototypeLabel}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{t.auth.fullNameLabel}</dt>
                  <dd className="font-bold text-sm text-[#0B1F3A] mt-1">{currentUser.fullName}</dd>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{t.auth.roleLabel}</dt>
                  <dd className="font-bold text-sm text-[#EA580C] mt-1">
                    {t.portal.roles[currentUser.role].title}
                  </dd>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{t.auth.emailLabel}</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0B1F3A] mt-1" dir="ltr">
                    {currentUser.email}
                  </dd>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{t.auth.phoneLabel}</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0B1F3A] mt-1" dir="ltr">
                    +91 {currentUser.phone}
                  </dd>
                </div>
              </dl>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">{c.sampleDetails}</p>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.auth.logoutBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
