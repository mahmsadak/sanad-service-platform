import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  LogOut,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { canAccessDashboard } from '../services/rbac';
import {
  AuthSession,
  BookingRecord,
  DemoRole,
  DemoUserAccount,
  PendingAction,
  ServiceItem,
  SupportRequest,
} from '../types/sanad';
import { SignInPage } from './SignInPage';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { CustomerDashboard } from './dashboards/CustomerDashboard';
import { ProTab, ProfessionalDashboard } from './dashboards/ProfessionalDashboard';

interface DemoPortalProps {
  currentUser: AuthSession | null;
  requestedDashboard: DemoRole;
  proInitialTab?: ProTab;
  pendingAction: PendingAction | null;
  onSelectDashboardTab: (role: DemoRole) => void;
  onSwitchToCreateAccount: () => void;
  demoUsers: DemoUserAccount[];
  onUpdateUserAccount: (
    userId: string,
    patch: Partial<Pick<DemoUserAccount, 'role' | 'status' | 'fullName'>>
  ) => void;
  onLoginSuccess: (session: AuthSession) => void;
  onLogout: () => void;
  onBackHome: () => void;
  bookings: BookingRecord[];
  services: ServiceItem[];
  supportRequests: SupportRequest[];
  onOpenBooking: (serviceId?: string) => void;
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onUpdateService: (serviceId: string, patch: Partial<ServiceItem>) => void;
  onSubmitSupportRequest: (payload: { name: string; email: string; message: string }) => void;
  onUpdateSupportStatus: (supportId: string, status: 'Open' | 'Resolved') => void;
  onResetDemoData: () => void;
}

const ROLE_ORDER: DemoRole[] = ['customer', 'professional', 'admin'];

export function DemoPortal({
  currentUser,
  requestedDashboard,
  proInitialTab = 'overview',
  pendingAction,
  onSelectDashboardTab,
  onSwitchToCreateAccount,
  demoUsers,
  onUpdateUserAccount,
  onLoginSuccess,
  onLogout,
  onBackHome,
  bookings,
  services,
  supportRequests,
  onOpenBooking,
  onUpdateBooking,
  onUpdateService,
  onSubmitSupportRequest,
  onUpdateSupportStatus,
  onResetDemoData,
}: DemoPortalProps) {
  const { t, dir } = useLanguage();
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const hasDashboardAccess = currentUser
    ? canAccessDashboard(currentUser.role, requestedDashboard)
    : false;

  if (!currentUser) {
    return (
      <SignInPage
        preferredRole={requestedDashboard}
        pendingAction={pendingAction}
        onLoginSuccess={onLoginSuccess}
        onSwitchToCreateAccount={onSwitchToCreateAccount}
        onBackHome={onBackHome}
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Context & Dashboard Route Bar */}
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
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-[#EA580C] border border-orange-200">
              {t.auth.demoPrototypeLabel}
            </span>
            <span className="text-xs font-semibold text-[#0B1F3A]">
              {`${t.nav.dashboard} · ${t.portal.roles[requestedDashboard].title}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dashboard Route Tabs (Enforced by RBAC) */}
            <div
              role="group"
              aria-label={t.portal.roleSelectionBreadcrumb}
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs"
            >
              {ROLE_ORDER.map((role) => {
                const isActive = requestedDashboard === role;
                const permitted = canAccessDashboard(currentUser.role, role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => onSelectDashboardTab(role)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                    }`}
                  >
                    {!permitted && <Lock className="w-3 h-3 text-slate-400" aria-hidden="true" />}
                    <span>{t.portal.roles[role].title}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-200 rounded-lg">
                <span className="font-semibold">{currentUser.fullName}</span>
                <span className="text-slate-400">·</span>
                <span className="text-[#EA580C] font-semibold">
                  {t.portal.roles[currentUser.role].title}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  showToast(t.auth.rbac.loggedOutToast);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.auth.logoutBtn}</span>
              </button>
            </div>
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

        {!hasDashboardAccess ? (
          /* RBAC Access Denied Screen */
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            role="alert"
            className="max-w-xl mx-auto my-8 bg-white border border-red-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-5"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold bg-[#0B1F3A] text-white">
                {t.auth.demoAuthBadge} · RBAC
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A]">
                {t.auth.rbac.accessDeniedTitle}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.auth.rbac.accessDeniedDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-start">
              <div>
                <p className="text-slate-500">{t.auth.rbac.currentRoleLabel}</p>
                <p className="font-bold text-[#0B1F3A] mt-0.5">
                  {t.portal.roles[currentUser.role].title} ({currentUser.fullName})
                </p>
              </div>
              <div>
                <p className="text-slate-500">{t.auth.rbac.requiredRoleLabel}</p>
                <p className="font-bold text-red-700 mt-0.5">
                  {t.portal.roles[requestedDashboard].title}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectDashboardTab(currentUser.role)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] rounded-xl transition-colors cursor-pointer"
              >
                <span>{t.auth.rbac.goToMyDashBtn}</span>
                <ArrowRight
                  className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  showToast(t.auth.rbac.loggedOutToast);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{t.auth.rbac.logoutSwitchBtn}</span>
              </button>
            </div>
          </motion.div>
        ) : requestedDashboard === 'customer' ? (
          <CustomerDashboard
            currentUser={currentUser}
            bookings={bookings}
            services={services}
            supportRequests={supportRequests}
            onOpenBooking={onOpenBooking}
            onUpdateBooking={onUpdateBooking}
            onSubmitSupportRequest={onSubmitSupportRequest}
            onLogout={() => {
              onLogout();
              showToast(t.auth.rbac.loggedOutToast);
            }}
            onNotify={showToast}
          />
        ) : requestedDashboard === 'professional' ? (
          <ProfessionalDashboard
            currentUser={currentUser}
            bookings={bookings}
            initialTab={proInitialTab}
            onUpdateBooking={onUpdateBooking}
            onLogout={() => {
              onLogout();
              showToast(t.auth.rbac.loggedOutToast);
            }}
            onNotify={showToast}
          />
        ) : (
          <AdminDashboard
            currentUser={currentUser}
            demoUsers={demoUsers}
            bookings={bookings}
            services={services}
            supportRequests={supportRequests}
            onUpdateBooking={onUpdateBooking}
            onUpdateService={onUpdateService}
            onUpdateSupportStatus={onUpdateSupportStatus}
            onUpdateUserAccount={onUpdateUserAccount}
            onLogout={() => {
              onLogout();
              showToast(t.auth.rbac.loggedOutToast);
            }}
            onNotify={showToast}
          />
        )}
      </div>
    </div>
  );
}
