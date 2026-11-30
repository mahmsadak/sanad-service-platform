import {
  Activity,
  Award,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Phone,
  Star,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { PROPERTY_TYPES, SAMPLE_TECHNICIANS, formatInr } from '../../data/sanadData';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedPropertyLabel,
  getTranslatedStatus,
} from '../../i18n/translations';
import { hasPermission } from '../../services/rbac';
import {
  AuthSession,
  BookingRecord,
  BookingStatus,
  PropertyType,
} from '../../types/sanad';
import { BookingProgressBar, StatusLabel } from '../StatusLabel';

export type ProTab = 'overview' | 'requests' | 'active' | 'completed' | 'earnings' | 'profile';

interface ProfessionalDashboardProps {
  currentUser: AuthSession;
  bookings: BookingRecord[];
  initialTab?: ProTab;
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onLogout: () => void;
  onNotify: (msg: string) => void;
}

export function ProfessionalDashboard({
  currentUser,
  bookings,
  initialTab = 'overview',
  onUpdateBooking,
  onLogout,
  onNotify,
}: ProfessionalDashboardProps) {
  const { t } = useLanguage();
  const p = t.portal.proDash;

  const [activeTab, setActiveTab] = useState<ProTab>(initialTab);
  const [available, setAvailable] = useState(true);
  const [propertyFilter, setPropertyFilter] = useState<'All' | PropertyType>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // RBAC: Lock Professional Dashboard to authenticated professional identity
  const activeTechName = currentUser.fullName;
  const matchedSampleTech = SAMPLE_TECHNICIANS.find(
    (tech) => tech.name.toLowerCase() === activeTechName.toLowerCase()
  );

  const activeTech = matchedSampleTech ?? {
    id: currentUser.userId,
    name: currentUser.fullName,
    specialty: t.portal.roles.professional.title,
    zoneCoverage: 'Local Service Zone (Demo)',
    samplePhone: currentUser.phone,
    experienceYears: 3,
    sampleJobsCompleted: 0,
    sampleRating: 4.9,
  };

  const matchesProp = (b: BookingRecord) =>
    propertyFilter === 'All' || b.propertyType === propertyFilter;

  const availableRequests = bookings.filter(
    (b) =>
      matchesProp(b) &&
      !b.rejectedByTechnicians?.includes(activeTechName) &&
      ((b.status === 'Requested' && !b.assignedTechnician) ||
        (b.status === 'Assigned' && b.assignedTechnician === activeTechName))
  );

  const allAvailableCount = bookings.filter(
    (b) =>
      !b.rejectedByTechnicians?.includes(activeTechName) &&
      ((b.status === 'Requested' && !b.assignedTechnician) ||
        (b.status === 'Assigned' && b.assignedTechnician === activeTechName))
  ).length;

  const activeQueue = bookings.filter(
    (b) =>
      matchesProp(b) &&
      b.assignedTechnician === activeTechName &&
      (b.status === 'Assigned' || b.status === 'Accepted' || b.status === 'In Progress')
  );

  const allActiveCount = bookings.filter(
    (b) =>
      b.assignedTechnician === activeTechName &&
      (b.status === 'Assigned' || b.status === 'Accepted' || b.status === 'In Progress')
  ).length;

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
  const ratedCompletedJobs = allCompletedForTech.filter(
    (b) => typeof b.customerRating === 'number'
  );
  const avgCustomerRating = ratedCompletedJobs.length
    ? (
        ratedCompletedJobs.reduce((sum, b) => sum + (b.customerRating ?? 0), 0) /
        ratedCompletedJobs.length
      ).toFixed(1)
    : activeTech.sampleRating.toFixed(1);

  const handleAcceptRequest = (bookingId: string) => {
    if (!hasPermission(currentUser.role, 'job:accept_reject')) return;
    onUpdateBooking(bookingId, {
      assignedTechnician: activeTechName,
      status: 'Accepted',
    });
    onNotify(p.statusUpdatedToast);
  };

  const handleRejectRequest = (booking: BookingRecord) => {
    if (!hasPermission(currentUser.role, 'job:accept_reject')) return;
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
    if (!hasPermission(currentUser.role, 'job:update_status')) return;
    const draft = (noteDrafts[bookingId] ?? '').trim();
    if (!draft) return;
    onUpdateBooking(bookingId, { technicianNotes: draft });
    setNoteDrafts((prev) => ({ ...prev, [bookingId]: '' }));
    onNotify(p.noteSavedToast);
  };

  const navItems: { id: ProTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: p.sidebarTabs.overview, icon: LayoutDashboard },
    {
      id: 'requests',
      label: `${p.sidebarTabs.requests} (${allAvailableCount})`,
      icon: Inbox,
    },
    {
      id: 'active',
      label: `${p.sidebarTabs.active} (${allActiveCount})`,
      icon: Activity,
    },
    {
      id: 'completed',
      label: `${p.sidebarTabs.completed} (${allCompletedForTech.length})`,
      icon: ClipboardList,
    },
    { id: 'earnings', label: p.sidebarTabs.earnings, icon: IndianRupee },
    { id: 'profile', label: p.sidebarTabs.profile, icon: UserCheck },
  ];

  const renderPropertyFilterBar = () => (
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
  );

  const renderRequestsSection = () => (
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
                  {req.addressDetails && (
                    <p className="text-[11px] text-slate-500">
                      {t.propertyTypes[req.propertyType].primaryLabel}:{' '}
                      {req.addressDetails.primaryValue} |{' '}
                      {t.propertyTypes[req.propertyType].secondaryLabel}:{' '}
                      {req.addressDetails.secondaryValue}
                    </p>
                  )}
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
  );

  const renderActiveSection = () => (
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
  );

  const renderCompletedSection = () => (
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
                  <p className="text-xs text-slate-500 mt-0.5">{job.address}</p>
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
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Top Professional Profile Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
            <Wrench className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">
              {p.profileTag} · {t.auth.demoPrototypeLabel}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A] mt-0.5">
              {activeTech.name}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {activeTech.specialty} · {activeTech.zoneCoverage} ·{' '}
              <span className="font-mono-tabular font-semibold text-[#0B1F3A]">
                {avgCustomerRating} ★
              </span>{' '}
              ({activeTech.sampleJobsCompleted + allCompletedForTech.length} {p.sampleJobsSuffix})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAvailable((prev) => !prev)}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto ${
            available
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-slate-100 text-slate-700 border-slate-300'
          }`}
        >
          {p.availabilityLabel} {available ? p.availableStatus : p.onBreakStatus}
        </button>
      </div>

      {/* SaaS Workspace Sidebar + Content */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 space-y-3">
          <nav
            role="tablist"
            aria-label={t.portal.roles.professional.title}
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
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">{p.kpiAvailable}</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#EA580C] mt-1">
                      {allAvailableCount}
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
                      {allActiveCount}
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

              {renderPropertyFilterBar()}
              {renderRequestsSection()}
              {renderActiveSection()}
            </>
          )}

          {/* TAB 2: NEW SERVICE REQUESTS */}
          {activeTab === 'requests' && (
            <>
              {renderPropertyFilterBar()}
              {renderRequestsSection()}
            </>
          )}

          {/* TAB 3: ACTIVE JOBS & STATUS UPDATES */}
          {activeTab === 'active' && (
            <>
              {renderPropertyFilterBar()}
              {renderActiveSection()}
            </>
          )}

          {/* TAB 4: COMPLETED JOBS HISTORY */}
          {activeTab === 'completed' && (
            <>
              {renderPropertyFilterBar()}
              {renderCompletedSection()}
            </>
          )}

          {/* TAB 5: SAMPLE EARNINGS & RATINGS */}
          {activeTab === 'earnings' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {p.earningsSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">{p.earningsSectionDesc}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">{p.kpiEarnings}</p>
                    <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
                      {formatInr(sampleEarnings)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">{p.completedCountLabel}</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#0B1F3A] mt-1">
                      {allCompletedForTech.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">{p.avgRatingLabel}</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#EA580C] mt-1">
                      {avgCustomerRating} ★
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                    {p.ratingsListTitle} ({ratedCompletedJobs.length})
                  </h3>
                </div>
                <div className="divide-y divide-slate-200">
                  {ratedCompletedJobs.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">{p.noRatingsMsg}</div>
                  ) : (
                    ratedCompletedJobs.map((job) => {
                      const locService = getServiceTranslation(
                        job.serviceId,
                        job.serviceName,
                        '',
                        '',
                        t
                      ).name;
                      return (
                        <div key={job.id} className="p-4 sm:p-5 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#0B1F3A]">
                              {locService} · {job.customerName}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: job.customerRating ?? 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-3.5 h-3.5 fill-[#EA580C] text-[#EA580C]"
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>
                          {job.customerReview && (
                            <p className="text-slate-600">&ldquo;{job.customerReview}&rdquo;</p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PROFESSIONAL PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xs">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {p.profileSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">{p.profileSectionDesc}</p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  {t.auth.demoPrototypeLabel}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{t.auth.fullNameLabel}</dt>
                  <dd className="font-bold text-sm text-[#0B1F3A] mt-1">{activeTech.name}</dd>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{p.specialtyLabel}</dt>
                  <dd className="font-semibold text-[#EA580C] mt-1">{activeTech.specialty}</dd>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{p.zoneLabel}</dt>
                  <dd className="font-semibold text-[#0B1F3A] mt-1">{activeTech.zoneCoverage}</dd>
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
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <dt className="text-slate-500">{p.experienceLabel}</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0B1F3A] mt-1">
                    {activeTech.experienceYears} {t.portal.customerDash.yrsExpSuffix}
                  </dd>
                </div>
              </dl>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setAvailable((prev) => !prev)}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    available
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  {p.availabilityLabel} {available ? p.availableStatus : p.onBreakStatus}
                </button>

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
