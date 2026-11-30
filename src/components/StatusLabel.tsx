import { Check, CheckCircle2, Clock, PlayCircle, UserCheck, XCircle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getTranslatedStatus } from '../i18n/translations';
import { BookingStatus } from '../types/sanad';

interface StatusLabelProps {
  status: BookingStatus;
  compact?: boolean;
}

export function StatusLabel({ status, compact = false }: StatusLabelProps) {
  const { t } = useLanguage();
  const label = getTranslatedStatus(status, t);

  const baseClass = compact
    ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap'
    : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap';

  switch (status) {
    case 'Completed':
      return (
        <span className={`${baseClass} bg-emerald-50 text-emerald-800 border-emerald-200`}>
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'In Progress':
      return (
        <span className={`${baseClass} bg-orange-50 text-[#C2410C] border-orange-200`}>
          <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Accepted':
      return (
        <span className={`${baseClass} bg-sky-50 text-sky-800 border-sky-200`}>
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Assigned':
      return (
        <span className={`${baseClass} bg-slate-100 text-[#0B1F3A] border-slate-300`}>
          <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Cancelled':
      return (
        <span className={`${baseClass} bg-red-50 text-red-700 border-red-200`}>
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Requested':
    default:
      return (
        <span className={`${baseClass} bg-amber-50 text-amber-800 border-amber-200`}>
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
}

const WORKFLOW_STAGES: BookingStatus[] = [
  'Requested',
  'Assigned',
  'Accepted',
  'In Progress',
  'Completed',
];

export function BookingProgressBar({ status }: { status: BookingStatus }) {
  const { t } = useLanguage();

  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 py-2 px-3 rounded-lg bg-red-50/70 border border-red-200 text-xs text-red-700">
        <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-medium">{getTranslatedStatus('Cancelled', t)}</span>
      </div>
    );
  }

  const activeIdx = Math.max(0, WORKFLOW_STAGES.indexOf(status));

  return (
    <div aria-label={t.bookingsSection.progressTitle} className="w-full">
      <div className="grid grid-cols-5 gap-1.5">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const isCompleted = idx < activeIdx || status === 'Completed';
          const isCurrent = idx === activeIdx && status !== 'Completed';

          return (
            <div key={stage} className="flex flex-col gap-1.5 min-w-0">
              <div
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  isCompleted
                    ? 'bg-emerald-600'
                    : isCurrent
                      ? 'bg-[#EA580C]'
                      : 'bg-slate-200'
                }`}
              />
              <span
                className={`text-[10px] sm:text-[11px] truncate ${
                  isCompleted
                    ? 'text-emerald-800 font-semibold'
                    : isCurrent
                      ? 'text-[#EA580C] font-semibold'
                      : 'text-slate-400 font-medium'
                }`}
                title={getTranslatedStatus(stage, t)}
              >
                {getTranslatedStatus(stage, t)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
