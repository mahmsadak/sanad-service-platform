import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Home,
  MapPin,
  ShieldAlert,
  Trees,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import {
  PREFERRED_TIME_SLOTS,
  PROPERTY_TYPES,
  formatInr,
  generateDemoBookingId,
} from '../data/sanadData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedCategory,
  getTranslatedPropertyLabel,
} from '../i18n/translations';
import { hasPermission } from '../services/rbac';
import { AuthSession, BookingRecord, PropertyType, ServiceItem } from '../types/sanad';
import { ServiceIcon } from './ServiceIcon';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: ServiceItem[];
  existingBookingIds: string[];
  initialServiceId?: string;
  currentUser: AuthSession | null;
  onOpenAuth: () => void;
  onLogoutAndSwitch: () => void;
  onBookingCreated: (booking: BookingRecord) => void;
  onViewBookings: () => void;
  onOpenPortal: () => void;
}

type ModalStep = 'form' | 'review' | 'confirmed';

function getDefaultDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

function getTodayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function PropertyIcon({ type }: { type: PropertyType }) {
  switch (type) {
    case 'Home':
      return <Home className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Hostel Room':
      return <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Office':
      return <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Remote/Rural':
      return <Trees className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
}

type FieldErrors = Partial<
  Record<
    | 'serviceId'
    | 'primaryAddress'
    | 'secondaryAddress'
    | 'preferredDate'
    | 'preferredTime'
    | 'customerName'
    | 'contactNumber'
    | 'problemDescription',
    string
  >
>;

export function BookingModal({
  isOpen,
  onClose,
  services,
  existingBookingIds,
  initialServiceId,
  currentUser,
  onOpenAuth,
  onLogoutAndSwitch,
  onBookingCreated,
  onViewBookings,
  onOpenPortal,
}: BookingModalProps) {
  const { t, dir } = useLanguage();
  const availableServices = services.filter((s) => s.available);
  const fallbackServiceId = availableServices[0]?.id ?? services[0]?.id ?? '';

  const [step, setStep] = useState<ModalStep>('form');
  const [serviceId, setServiceId] = useState<string>(initialServiceId || fallbackServiceId);
  const [propertyType, setPropertyType] = useState<PropertyType>('Home');
  const [primaryAddress, setPrimaryAddress] = useState<string>('');
  const [secondaryAddress, setSecondaryAddress] = useState<string>('');
  const [landmarkNote, setLandmarkNote] = useState<string>('');
  const [preferredDate, setPreferredDate] = useState<string>(getDefaultDate());
  const [preferredTime, setPreferredTime] = useState<string>(PREFERRED_TIME_SLOTS[0]);
  const [customerName, setCustomerName] = useState<string>('');
  const [contactNumber, setContactNumber] = useState<string>('');
  const [problemDescription, setProblemDescription] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const isBookingRestricted =
    !currentUser || !hasPermission(currentUser.role, 'booking:create');

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setConfirmedBooking(null);
      setFieldErrors({});
      setCopiedId(false);
      if (initialServiceId) {
        setServiceId(initialServiceId);
      } else if (!serviceId && fallbackServiceId) {
        setServiceId(fallbackServiceId);
      }
      if (currentUser?.role === 'customer') {
        setCustomerName((prev) => prev || currentUser.fullName);
        setContactNumber((prev) => prev || currentUser.phone);
      }
    }
  }, [isOpen, initialServiceId, fallbackServiceId, serviceId, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedService =
    services.find((s) => s.id === serviceId) ?? availableServices[0] ?? services[0];
  const localizedSelected = selectedService
    ? getServiceTranslation(
        selectedService.id,
        selectedService.name,
        selectedService.description,
        selectedService.durationLabel,
        t
      )
    : null;
  const addressConfig = t.propertyTypes[propertyType];

  const handlePropertyTypeChange = (nextType: PropertyType) => {
    setPropertyType(nextType);
    setPrimaryAddress('');
    setSecondaryAddress('');
    setLandmarkNote('');
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.primaryAddress;
      delete next.secondaryAddress;
      return next;
    });
  };

  const normalizeIndianPhone = (raw: string): string => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      return digits.slice(1);
    }
    return digits;
  };

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (!selectedService) {
      errors.serviceId = t.bookingModal.errService;
    }
    if (primaryAddress.trim().length < 3) {
      errors.primaryAddress = addressConfig.primaryError;
    }
    if (secondaryAddress.trim().length < 4) {
      errors.secondaryAddress = addressConfig.secondaryError;
    }
    if (!preferredDate || preferredDate < getTodayIso()) {
      errors.preferredDate = t.bookingModal.errDate;
    }
    if (!preferredTime) {
      errors.preferredTime = t.bookingModal.errTime;
    }
    if (customerName.trim().length < 2) {
      errors.customerName = t.bookingModal.errName;
    }
    const cleanedPhone = normalizeIndianPhone(contactNumber);
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      errors.contactNumber = t.bookingModal.errPhone;
    }
    if (problemDescription.trim().length < 8) {
      errors.problemDescription = t.bookingModal.errProblem;
    }

    return errors;
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBookingRestricted) return;
    const errors = validateForm();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setStep('review');
  };

  const handleConfirmBooking = () => {
    if (!selectedService || isBookingRestricted) return;

    const cleanedPhone = normalizeIndianPhone(contactNumber);
    const trimmedPrimary = primaryAddress.trim();
    const trimmedSecondary = secondaryAddress.trim();
    const trimmedNote = landmarkNote.trim();

    const combinedAddress = [trimmedPrimary, trimmedSecondary, trimmedNote]
      .filter(Boolean)
      .join(', ');

    const newBooking: BookingRecord = {
      id: generateDemoBookingId(existingBookingIds),
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      samplePriceInr: selectedService.samplePriceInr,
      propertyType,
      preferredDate,
      preferredTime,
      customerId: currentUser?.role === 'customer' ? currentUser.userId : undefined,
      customerEmail: currentUser?.role === 'customer' ? currentUser.email : undefined,
      customerName: customerName.trim(),
      contactNumber: cleanedPhone,
      address: combinedAddress,
      addressDetails: {
        primaryLabel: addressConfig.primaryLabel,
        primaryValue: trimmedPrimary,
        secondaryLabel: addressConfig.secondaryLabel,
        secondaryValue: trimmedSecondary,
        landmarkNote: trimmedNote || undefined,
      },
      problemDescription: problemDescription.trim(),
      status: 'Requested',
      assignedTechnician: null,
      createdAt: new Date().toISOString(),
      isDemoSample: false,
    };

    onBookingCreated(newBooking);
    setConfirmedBooking(newBooking);
    setStep('confirmed');
  };

  const handleCopyBookingId = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(confirmedBooking.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setCopiedId(false);
    }
  };

  const handleResetAndClose = () => {
    setCustomerName('');
    setContactNumber('');
    setPrimaryAddress('');
    setSecondaryAddress('');
    setLandmarkNote('');
    setProblemDescription('');
    setFieldErrors({});
    setConfirmedBooking(null);
    setStep('form');
    onClose();
  };

  const errorCount = Object.keys(fieldErrors).length;
  const activeStepNum = step === 'form' ? 1 : step === 'review' ? 2 : 3;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/65 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl my-auto overflow-hidden"
      >
        {/* Modal Header + Step Progress Indicator */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/80 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2
                id="booking-modal-title"
                className="font-display text-lg font-bold text-[#0B1F3A]"
              >
                {step === 'confirmed'
                  ? t.bookingModal.titleConfirmed
                  : step === 'review'
                    ? t.bookingModal.titleReview
                    : t.bookingModal.titleForm}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {step === 'confirmed'
                  ? t.bookingModal.subConfirmed
                  : step === 'review'
                    ? t.bookingModal.subReview
                    : t.bookingModal.subForm}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              aria-label={t.bookingModal.closeBtn}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 3-Step Visual Stepper */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { num: 1, label: t.bookingModal.step1Label },
              { num: 2, label: t.bookingModal.step2Label },
              { num: 3, label: t.bookingModal.step3Label },
            ].map((s) => {
              const done = activeStepNum > s.num || activeStepNum === 3;
              const current = activeStepNum === s.num && activeStepNum !== 3;
              return (
                <div key={s.num} className="space-y-1">
                  <div
                    className={`h-1 rounded-full transition-colors ${
                      done ? 'bg-emerald-600' : current ? 'bg-[#EA580C]' : 'bg-slate-200'
                    }`}
                  />
                  <p
                    className={`text-[11px] font-medium truncate ${
                      done
                        ? 'text-emerald-800'
                        : current
                          ? 'text-[#EA580C] font-semibold'
                          : 'text-slate-400'
                    }`}
                  >
                    <span className="font-mono-tabular">{s.num}.</span> {s.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP 3: SUCCESS CONFIRMATION */}
        {step === 'confirmed' && confirmedBooking ? (
          <motion.div
            key="step-confirmed"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="p-6 sm:p-8 max-h-[78vh] overflow-y-auto"
          >
            <div className="max-w-xl mx-auto text-center mb-7">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                {t.bookingModal.confirmedHeading}
              </h3>
              <p className="text-sm text-slate-600 mt-2">{t.bookingModal.confirmedDesc}</p>
              <div className="mt-4 inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-slate-100 border border-slate-200">
                <span className="text-xs font-medium text-slate-500">
                  {t.bookingModal.demoIdLabel}
                </span>
                <span className="font-mono-tabular text-sm font-bold text-[#0B1F3A]" dir="ltr">
                  {confirmedBooking.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyBookingId}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#0B1F3A] bg-white border border-slate-200 hover:border-[#0B1F3A] rounded cursor-pointer transition-colors"
                >
                  {copiedId ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                      <span>{t.bookingModal.copiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>{t.bookingModal.copyBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl bg-slate-50 border border-slate-200 text-sm mb-6">
              <div>
                <p className="text-xs text-slate-500">{t.bookingModal.selectServiceLabel}</p>
                <p className="font-semibold text-[#0B1F3A] mt-0.5">
                  {
                    getServiceTranslation(
                      confirmedBooking.serviceId,
                      confirmedBooking.serviceName,
                      '',
                      '',
                      t
                    ).name
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.bookingModal.summaryBaseFee}</p>
                <p className="font-mono-tabular font-semibold text-[#0B1F3A] mt-0.5">
                  {formatInr(confirmedBooking.samplePriceInr)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.bookingModal.propertyTypeLabel}</p>
                <p className="font-medium text-[#0B1F3A] mt-0.5">
                  {getTranslatedPropertyLabel(confirmedBooking.propertyType, t)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.bookingModal.summaryTime}</p>
                <p className="font-mono-tabular font-medium text-[#0B1F3A] mt-0.5" dir="ltr">
                  {confirmedBooking.preferredDate} · {confirmedBooking.preferredTime}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.bookingModal.reviewCustomerName}</p>
                <p className="font-medium text-[#0B1F3A] mt-0.5">
                  {confirmedBooking.customerName} ·{' '}
                  <span className="font-mono-tabular" dir="ltr">
                    {confirmedBooking.contactNumber}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.bookingModal.reviewPropertyTitle}</p>
                <p className="font-medium text-[#0B1F3A] mt-0.5">{confirmedBooking.address}</p>
              </div>
              <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                <p className="text-xs text-slate-500">{t.bookingModal.reviewProblem}</p>
                <p className="text-slate-700 mt-0.5">{confirmedBooking.problemDescription}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleResetAndClose();
                  onViewBookings();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132D52] active:scale-[0.98] rounded-lg transition-all cursor-pointer"
              >
                {t.bookingModal.viewInBookingsBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleResetAndClose();
                  onOpenPortal();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-[#EA580C] bg-orange-50 hover:bg-orange-100 border border-orange-200 active:scale-[0.98] rounded-lg transition-all cursor-pointer"
              >
                {t.bookingModal.openCustomerDashBtn}
              </button>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
              >
                {t.bookingModal.closeBtn}
              </button>
            </div>
          </motion.div>
        ) : step === 'review' && selectedService && localizedSelected ? (
          /* STEP 2: BOOKING SUMMARY BEFORE CONFIRMATION */
          <motion.div
            key="step-review"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="p-6 sm:p-8 max-h-[78vh] overflow-y-auto space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
                  <ServiceIcon iconKey={selectedService.icon} className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {getTranslatedCategory(selectedService.category, t)} ·{' '}
                    {localizedSelected.durationLabel}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                    {localizedSelected.name}
                  </h3>
                </div>
              </div>

              <div className="sm:text-end">
                <p className="text-xs text-slate-500">{t.bookingModal.summaryBaseFee}</p>
                <p className="font-mono-tabular text-2xl font-extrabold text-[#0B1F3A]">
                  {formatInr(selectedService.samplePriceInr)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.bookingModal.reviewPropertyTitle} ({getTranslatedPropertyLabel(propertyType, t)})
                </h4>
                <div>
                  <p className="text-xs text-slate-500">{addressConfig.primaryLabel}</p>
                  <p className="font-semibold text-[#0B1F3A] mt-0.5">{primaryAddress.trim()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{addressConfig.secondaryLabel}</p>
                  <p className="font-medium text-[#0B1F3A] mt-0.5">{secondaryAddress.trim()}</p>
                </div>
                {landmarkNote.trim() && (
                  <div>
                    <p className="text-xs text-slate-500">{addressConfig.noteLabel}</p>
                    <p className="text-slate-700 mt-0.5">{landmarkNote.trim()}</p>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.bookingModal.reviewScheduleTitle}
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500">{t.bookingModal.summaryDate}</p>
                    <p className="font-mono-tabular font-semibold text-[#0B1F3A] mt-0.5" dir="ltr">
                      {preferredDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{t.bookingModal.summaryTime}</p>
                    <p className="font-mono-tabular font-semibold text-[#0B1F3A] mt-0.5" dir="ltr">
                      {preferredTime}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500">{t.bookingModal.reviewCustomerName}</p>
                    <p className="font-semibold text-[#0B1F3A] mt-0.5">{customerName.trim()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{t.bookingModal.reviewPhone}</p>
                    <p className="font-mono-tabular font-semibold text-[#0B1F3A] mt-0.5" dir="ltr">
                      {normalizeIndianPhone(contactNumber)}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs text-slate-500">{t.bookingModal.reviewProblem}</p>
                  <p className="text-slate-700 mt-0.5">{problemDescription.trim()}</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 text-xs text-slate-700 leading-relaxed">
              {t.bookingModal.reviewNotice}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft
                  className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.bookingModal.editDetailsBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmBooking}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg shadow-xs transition-all cursor-pointer"
              >
                <span>{t.bookingModal.confirmGenerateBtn}</span>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        ) : (
          /* STEP 1: BOOKING FORM */
          <form onSubmit={handleReviewSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 max-h-[72vh] overflow-y-auto">
              {/* Role & RBAC Status Banner */}
              {!currentUser ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0B1F3A]">
                      {t.bookingModal.chooseRolePromptTitle}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      {t.bookingModal.chooseRolePromptDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>
                      {t.auth.signInNav} / {t.bookingModal.chooseRoleBtn}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              ) : isBookingRestricted ? (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-bold text-red-900">{t.auth.rbac.bookingRestrictedTitle}</p>
                      <p className="text-red-800 mt-0.5 leading-relaxed">
                        {t.auth.rbac.bookingRestrictedDesc}
                      </p>
                      <p className="text-red-700 mt-1">
                        {t.auth.rbac.currentRoleLabel}{' '}
                        <strong>{t.portal.roles[currentUser.role].title}</strong> ({currentUser.fullName})
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onLogoutAndSwitch}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
                    >
                      {t.auth.rbac.logoutSwitchBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleResetAndClose();
                        onOpenPortal();
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-lg transition-colors cursor-pointer"
                    >
                      {t.auth.rbac.goToMyDashBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="px-3.5 py-2.5 rounded-xl bg-orange-50/70 border border-orange-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#0B1F3A]">
                    <span className="font-semibold">{t.bookingModal.activeDemoRolePrefix}</span>{' '}
                    <strong className="text-[#EA580C]">
                      {t.portal.roles[currentUser.role].title}
                    </strong>{' '}
                    ({currentUser.fullName} · {t.auth.demoAuthBadge})
                  </span>
                  <button
                    type="button"
                    onClick={onLogoutAndSwitch}
                    className="font-semibold text-[#0B1F3A] hover:text-[#EA580C] underline underline-offset-2 cursor-pointer"
                  >
                    {t.auth.logoutBtn}
                  </button>
                </div>
              )}

              {errorCount > 0 && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.bookingModal.fixErrorsBanner}</span>
                </div>
              )}

              {/* Service Selector */}
              <div>
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {t.bookingModal.selectServiceLabel} <span className="text-[#EA580C]">*</span>
                </label>
                <select
                  id="booking-service"
                  value={serviceId}
                  onChange={(e) => {
                    setServiceId(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, serviceId: undefined }));
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-[#EA580C]"
                >
                  {availableServices.map((service) => {
                    const loc = getServiceTranslation(
                      service.id,
                      service.name,
                      service.description,
                      service.durationLabel,
                      t
                    );
                    return (
                      <option key={service.id} value={service.id}>
                        {loc.name} — {formatInr(service.samplePriceInr)}
                      </option>
                    );
                  })}
                </select>
                {fieldErrors.serviceId && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.serviceId}</p>
                )}
              </div>

              {/* Property Type Selector */}
              <div>
                <span className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  {t.bookingModal.propertyTypeLabel} <span className="text-[#EA580C]">*</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PROPERTY_TYPES.map((item) => {
                    const active = propertyType === item.type;
                    const propLoc = t.propertyTypes[item.type];
                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => handlePropertyTypeChange(item.type)}
                        className={`flex flex-col items-start gap-1 p-3 rounded-lg border text-start transition-all duration-150 cursor-pointer ${
                          active
                            ? 'border-[#EA580C] bg-orange-50/70 text-[#0B1F3A] ring-1 ring-[#EA580C]/20'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-xs">
                          <span className={active ? 'text-[#EA580C]' : 'text-slate-500'}>
                            <PropertyIcon type={item.type} />
                          </span>
                          <span>{propLoc.label}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 leading-snug">
                          {propLoc.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Property-Specific Address Fields */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B1F3A]">
                    {addressConfig.label} · {t.bookingModal.addressSectionSuffix}
                  </span>
                  <span className="text-[11px] text-slate-500">{t.bookingModal.tailoredNote}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-address-primary"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {addressConfig.primaryLabel} <span className="text-[#EA580C]">*</span>
                    </label>
                    <input
                      id="booking-address-primary"
                      type="text"
                      placeholder={addressConfig.primaryPlaceholder}
                      value={primaryAddress}
                      onChange={(e) => {
                        setPrimaryAddress(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, primaryAddress: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.primaryAddress)}
                      className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                        fieldErrors.primaryAddress ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                      }`}
                    />
                    {fieldErrors.primaryAddress && (
                      <p className="text-xs text-red-700 mt-1">{fieldErrors.primaryAddress}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-address-secondary"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {addressConfig.secondaryLabel} <span className="text-[#EA580C]">*</span>
                    </label>
                    <input
                      id="booking-address-secondary"
                      type="text"
                      placeholder={addressConfig.secondaryPlaceholder}
                      value={secondaryAddress}
                      onChange={(e) => {
                        setSecondaryAddress(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, secondaryAddress: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.secondaryAddress)}
                      className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                        fieldErrors.secondaryAddress
                          ? 'border-red-500 bg-red-50/20'
                          : 'border-slate-300'
                      }`}
                    />
                    {fieldErrors.secondaryAddress && (
                      <p className="text-xs text-red-700 mt-1">{fieldErrors.secondaryAddress}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-address-note"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {addressConfig.noteLabel}
                  </label>
                  <input
                    id="booking-address-note"
                    type="text"
                    placeholder={addressConfig.notePlaceholder}
                    value={landmarkNote}
                    onChange={(e) => setLandmarkNote(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                  />
                </div>
              </div>

              {/* Date and Preferred Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>
                      {t.bookingModal.preferredDateLabel} <span className="text-[#EA580C]">*</span>
                    </span>
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={getTodayIso()}
                    value={preferredDate}
                    onChange={(e) => {
                      setPreferredDate(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, preferredDate: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.preferredDate)}
                    className={`w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                      fieldErrors.preferredDate ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.preferredDate && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.preferredDate}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-time"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>
                      {t.bookingModal.preferredTimeLabel} <span className="text-[#EA580C]">*</span>
                    </span>
                  </label>
                  <select
                    id="booking-time"
                    value={preferredTime}
                    onChange={(e) => {
                      setPreferredTime(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, preferredTime: undefined }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                  >
                    {PREFERRED_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Customer Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.bookingModal.customerNameLabel} <span className="text-[#EA580C]">*</span>
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    placeholder={t.bookingModal.customerNamePlaceholder}
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, customerName: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.customerName)}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                      fieldErrors.customerName ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.customerName && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.bookingModal.phoneLabel} <span className="text-[#EA580C]">*</span>
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder={t.bookingModal.phonePlaceholder}
                    value={contactNumber}
                    onChange={(e) => {
                      setContactNumber(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, contactNumber: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.contactNumber)}
                    className={`w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                      fieldErrors.contactNumber ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.contactNumber && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.contactNumber}</p>
                  )}
                </div>
              </div>

              {/* Problem Description */}
              <div>
                <label
                  htmlFor="booking-problem"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {t.bookingModal.problemLabel} <span className="text-[#EA580C]">*</span>
                </label>
                <textarea
                  id="booking-problem"
                  rows={3}
                  placeholder={t.bookingModal.problemPlaceholder}
                  value={problemDescription}
                  onChange={(e) => {
                    setProblemDescription(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, problemDescription: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.problemDescription)}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                    fieldErrors.problemDescription
                      ? 'border-red-500 bg-red-50/20'
                      : 'border-slate-300'
                  }`}
                />
                {fieldErrors.problemDescription && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.problemDescription}</p>
                )}
              </div>
            </div>

            {/* Right Live Summary Sidebar */}
            <aside className="lg:col-span-4 bg-slate-50 border-t lg:border-t-0 lg:border-s border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B1F3A] uppercase tracking-wider mb-4">
                  {t.bookingModal.summarySidebarTitle}
                </h3>

                {selectedService && localizedSelected && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 pb-4 border-b border-slate-200">
                      <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
                        <ServiceIcon iconKey={selectedService.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[#0B1F3A]">
                          {localizedSelected.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {getTranslatedCategory(selectedService.category, t)} ·{' '}
                          {localizedSelected.durationLabel}
                        </p>
                      </div>
                    </div>

                    <dl className="space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">{t.bookingModal.summaryProperty}</dt>
                        <dd className="font-semibold text-[#0B1F3A]">
                          {getTranslatedPropertyLabel(propertyType, t)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">{t.bookingModal.summaryDate}</dt>
                        <dd className="font-mono-tabular font-medium text-[#0B1F3A]" dir="ltr">
                          {preferredDate || '—'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">{t.bookingModal.summaryTime}</dt>
                        <dd className="font-mono-tabular font-medium text-[#0B1F3A]" dir="ltr">
                          {preferredTime}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 pt-2.5 border-t border-slate-200">
                        <dt className="text-slate-600 font-medium">
                          {t.bookingModal.summaryBaseFee}
                        </dt>
                        <dd className="font-mono-tabular text-base font-bold text-[#0B1F3A]">
                          {formatInr(selectedService.samplePriceInr)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                <div className="mt-5 p-3.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  {t.bookingModal.summaryDemoNotice}
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="submit"
                  disabled={isBookingRestricted}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-xs transition-all cursor-pointer"
                >
                  <span>{t.bookingModal.reviewBtn}</span>
                  <ArrowRight
                    className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full py-2.5 px-4 text-xs font-medium text-slate-600 hover:text-[#0B1F3A] transition-colors cursor-pointer"
                >
                  {t.bookingModal.cancelBtn}
                </button>
              </div>
            </aside>
          </form>
        )}
      </motion.div>
    </div>
  );
}
