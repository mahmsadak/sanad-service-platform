import { Calendar, ChevronDown, ChevronUp, Search, X, XCircle } from 'lucide-react';
import { useState } from 'react';
import { formatInr } from '../data/sanadData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedPropertyLabel,
  getTranslatedStatus,
} from '../i18n/translations';
import { canCustomerCancelBooking } from '../services/rbac';
import { AuthSession, BookingRecord, BookingStatus } from '../types/sanad';
import { BookingProgressBar, StatusLabel } from './StatusLabel';

interface BookingHistorySectionProps {
  bookings: BookingRecord[];
  currentUser: AuthSession | null;
  onCancelBooking: (bookingId: string) => void;
  onOpenBooking: () => void;
  onOpenPortal: () => void;
}

const STATUS_FILTERS: ('All' | BookingStatus)[] = [
  'All',
  'Requested',
  'Assigned',
  'Accepted',
  'In Progress',
  'Completed',
  'Cancelled',
];

export function BookingHistorySection({
  bookings,
  currentUser,
  onCancelBooking,
  onOpenBooking,
  onOpenPortal,
}: BookingHistorySectionProps) {
  const { t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
  const canBook = !currentUser || currentUser.role === 'customer';

  const hasActiveFilter = statusFilter !== 'All' || query.trim().length > 0;

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const q = query.trim().toLowerCase();
    const translatedService = getServiceTranslation(
      b.serviceId,
      b.serviceName,
      '',
      '',
      t
    ).name;
    const matchesQuery =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.serviceName.toLowerCase().includes(q) ||
      translatedService.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.propertyType.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <section id="bookings" className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
              {t.bookingsSection.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
              {t.bookingsSection.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              {t.bookingsSection.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenPortal}
              className="px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.bookingsSection.openDashboards}
            </button>
            {canBook && (
              <button
                type="button"
                onClick={onOpenBooking}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg shadow-2xs transition-all whitespace-nowrap cursor-pointer"
              >
                {t.bookingsSection.newBooking}
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div
            role="tablist"
            aria-label={t.bookingsSection.title}
            className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs"
          >
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              const label =
                status === 'All' ? t.bookingsSection.allTab : getTranslatedStatus(status, t);
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.bookingsSection.searchPlaceholder}
              aria-label={t.bookingsSection.searchPlaceholder}
              className="w-full ps-9 pe-8 py-2.5 text-xs bg-white border border-slate-200 rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.bookingsSection.clearFiltersBtn}
                className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0B1F3A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-2xs">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
              {t.bookingsSection.emptyTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
              {t.bookingsSection.emptyDesc}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('All');
                    setQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {t.bookingsSection.clearFiltersBtn}
                </button>
              )}
              {canBook && (
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg transition-all cursor-pointer"
                >
                  {t.bookingsSection.bookServiceBtn}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200 shadow-2xs">
            {filteredBookings.map((booking) => {
              const isExpanded = expandedId === booking.id;
              const isCancellableStatus =
                booking.status === 'Requested' ||
                booking.status === 'Assigned' ||
                booking.status === 'Accepted';
              const isEligibleForCancel = currentUser
                ? canCustomerCancelBooking(currentUser, booking)
                : false;
              const isConfirmingCancel = pendingCancelId === booking.id;
              const localizedServiceName = getServiceTranslation(
                booking.serviceId,
                booking.serviceName,
                '',
                '',
                t
              ).name;
              const localizedProp = getTranslatedPropertyLabel(booking.propertyType, t);

              return (
                <div key={booking.id} className="p-4 sm:p-5 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                            {booking.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{localizedProp}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular" dir="ltr">
                            {booking.preferredDate} ({booking.preferredTime})
                          </span>
                          {booking.isDemoSample && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-500 italic">
                                {t.bookingsSection.sampleRecordTag}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-base font-bold text-[#0B1F3A] mt-1">
                          {localizedServiceName}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">
                          {booking.customerName} · {booking.address}
                        </p>
                      </div>

                      {/* Visible Workflow Progress Bar */}
                      <div className="max-w-xl pt-0.5">
                        <BookingProgressBar status={booking.status} />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 shrink-0">
                      <div className="text-start lg:text-end me-1">
                        <StatusLabel status={booking.status} />
                        <p className="font-mono-tabular text-xs font-semibold text-[#0B1F3A] mt-1.5">
                          {t.bookingsSection.estPrefix} {formatInr(booking.samplePriceInr)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>
                            {isExpanded ? t.bookingsSection.hideBtn : t.bookingsSection.detailsBtn}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        {isEligibleForCancel && !isConfirmingCancel && (
                          <button
                            type="button"
                            onClick={() => setPendingCancelId(booking.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.bookingsSection.cancelBtn}</span>
                          </button>
                        )}

                        {!isEligibleForCancel && isCancellableStatus && (
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            {t.auth.rbac.cancelRestrictedHint}
                          </span>
                        )}

                        {isEligibleForCancel && isConfirmingCancel && (
                          <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg p-1">
                            <button
                              type="button"
                              onClick={() => {
                                onCancelBooking(booking.id);
                                setPendingCancelId(null);
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded cursor-pointer whitespace-nowrap"
                            >
                              {t.bookingsSection.confirmCancelBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingCancelId(null)}
                              className="px-2 py-1 text-[11px] font-medium text-slate-700 hover:text-[#0B1F3A] cursor-pointer whitespace-nowrap"
                            >
                              {t.bookingsSection.keepBtn}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <p className="text-slate-500">{t.bookingsSection.issueReported}</p>
                        <p className="text-[#0B1F3A] mt-0.5 leading-relaxed">
                          {booking.problemDescription}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">
                          {t.bookingsSection.contactAndAddress} ({localizedProp})
                        </p>
                        <p className="text-[#0B1F3A] font-mono-tabular mt-0.5" dir="ltr">
                          {booking.contactNumber}
                        </p>
                        {booking.addressDetails ? (
                          <div className="text-slate-600 mt-1 space-y-0.5">
                            <p>
                              <span className="text-slate-500">
                                {t.propertyTypes[booking.propertyType].primaryLabel}:
                              </span>{' '}
                              {booking.addressDetails.primaryValue}
                            </p>
                            <p>
                              <span className="text-slate-500">
                                {t.propertyTypes[booking.propertyType].secondaryLabel}:
                              </span>{' '}
                              {booking.addressDetails.secondaryValue}
                            </p>
                            {booking.addressDetails.landmarkNote && (
                              <p>
                                <span className="text-slate-500">
                                  {t.bookingsSection.addressNotePrefix}
                                </span>{' '}
                                {booking.addressDetails.landmarkNote}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-slate-600 mt-0.5">{booking.address}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-slate-500">{t.bookingsSection.assignedTechLabel}</p>
                        <p className="text-[#0B1F3A] font-medium mt-0.5">
                          {booking.assignedTechnician || t.bookingsSection.awaitingTech}
                        </p>
                        {booking.technicianNotes && (
                          <p className="text-slate-600 mt-1">{booking.technicianNotes}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
