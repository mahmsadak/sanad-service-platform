import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AuthErrorCode,
  DEMO_SAMPLE_CREDENTIALS,
  authService,
  isValidEmail,
} from '../services/authService';
import { AuthSession, DemoRole, PendingAction } from '../types/sanad';

interface SignInPageProps {
  preferredRole?: DemoRole;
  pendingAction: PendingAction | null;
  onLoginSuccess: (session: AuthSession) => void;
  onSwitchToCreateAccount: () => void;
  onBackHome: () => void;
}

const ROLE_ORDER: DemoRole[] = ['customer', 'professional', 'admin'];

export function SignInPage({
  preferredRole = 'customer',
  pendingAction,
  onLoginSuccess,
  onSwitchToCreateAccount,
  onBackHome,
}: SignInPageProps) {
  const { t, dir } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [filledRoleBanner, setFilledRoleBanner] = useState<DemoRole | null>(null);

  const mapAuthError = (code?: AuthErrorCode): string => {
    if (!code) return t.auth.errors.INVALID_CREDENTIALS;
    return t.auth.errors[code];
  };

  const pendingMessage =
    pendingAction?.type === 'book'
      ? t.auth.pendingActionBook
      : pendingAction?.type === 'accept_job'
        ? t.auth.pendingActionJob
        : pendingAction?.type === 'dashboard'
          ? t.auth.pendingActionDash
          : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const nextErrors: { email?: string; password?: string } = {};

    if (!isValidEmail(email)) {
      nextErrors.email = t.auth.errors.INVALID_EMAIL;
    }
    if (!password || password.length < 1) {
      nextErrors.password = t.auth.errors.INVALID_PASSWORD;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await authService.login({ email, password });
      if (!result.ok || !result.session) {
        setLoginError(mapAuthError(result.errorCode));
        return;
      }
      onLoginSuccess(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillSampleCredentials = (role: DemoRole) => {
    const sample = DEMO_SAMPLE_CREDENTIALS[role];
    setEmail(sample.email);
    setPassword(sample.samplePasscode);
    setLoginError('');
    setFieldErrors({});
    setFilledRoleBanner(role);
  };

  const handleDirectRoleSignIn = async (role: DemoRole) => {
    const sample = DEMO_SAMPLE_CREDENTIALS[role];
    setLoginError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const result = await authService.login({
        email: sample.email,
        password: sample.samplePasscode,
      });
      if (!result.ok || !result.session) {
        setLoginError(mapAuthError(result.errorCode));
        return;
      }
      onLoginSuccess(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Breadcrumb & Page Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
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
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-[#EA580C] border border-orange-200">
              {t.auth.demoPrototypeLabel}
            </span>
            <span className="text-xs font-semibold text-[#0B1F3A]">{t.auth.loginTab}</span>
          </div>

          <button
            type="button"
            onClick={onSwitchToCreateAccount}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:text-white bg-white hover:bg-[#0B1F3A] border border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.auth.createAccountNav}</span>
          </button>
        </div>

        {/* Redirect Context Banner when arriving from Book / Accept Job / Dashboard */}
        {pendingMessage && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="p-4 rounded-2xl bg-[#0B1F3A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm font-medium leading-relaxed">{pendingMessage}</p>
            </div>
            <button
              type="button"
              onClick={onSwitchToCreateAccount}
              className="px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-orange-50 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              {t.auth.createAccountNav}
            </button>
          </motion.div>
        )}

        {/* Explicit DEMO AUTHENTICATION Notice Banner */}
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200 flex flex-col sm:flex-row sm:items-start gap-3.5 shadow-2xs">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#0B1F3A] text-white tracking-wide">
                {t.auth.demoAuthBadge}
              </span>
              <h2 className="font-display text-sm font-bold text-[#0B1F3A]">
                {t.auth.demoAuthBannerTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{t.auth.demoAuthBannerDesc}</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left: Dedicated Sign In Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A]">
                  {t.auth.loginTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                  {t.auth.loginSubtitle}
                </p>
              </div>
            </div>

            {filledRoleBanner && (
              <div
                role="status"
                className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs text-[#0B1F3A] flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#EA580C]">
                    {t.portal.roles[filledRoleBanner].title}
                  </strong>{' '}
                  ({DEMO_SAMPLE_CREDENTIALS[filledRoleBanner].email})
                </span>
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="signin-email"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {t.auth.emailLabel} <span className="text-[#EA580C]">*</span>
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      if (loginError) setLoginError('');
                    }}
                    placeholder={t.auth.emailPlaceholder}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`w-full ps-10 pe-3.5 py-2.5 text-sm bg-white border rounded-xl text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                      fieldErrors.email ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {t.auth.passwordLabel} <span className="text-[#EA580C]">*</span>
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    dir="ltr"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      if (loginError) setLoginError('');
                    }}
                    placeholder={t.auth.passwordPlaceholder}
                    aria-invalid={Boolean(fieldErrors.password)}
                    className={`w-full ps-10 pe-10 py-2.5 text-sm bg-white border rounded-xl text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                      fieldErrors.password ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F3A] p-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] disabled:opacity-60 rounded-xl shadow-xs transition-all cursor-pointer mt-2"
              >
                <span>{t.auth.signInBtn}</span>
                <ArrowRight
                  className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={onSwitchToCreateAccount}
                className="text-xs sm:text-sm font-semibold text-[#0B1F3A] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer text-start"
              >
                {t.auth.switchToCreateAccount}
              </button>
            </div>

            {/* Production Security Readiness Note */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="text-xs font-bold text-[#0B1F3A]">{t.auth.securityArchTitle}</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {t.auth.securityArchDesc}
              </p>
            </div>
          </div>

          {/* Right: Pre-Seeded Sample Demo Accounts */}
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-50 text-[#EA580C] border border-orange-200">
                {t.portal.demoOnlyBadge}
              </span>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A] mt-2">
                {t.auth.quickDemoTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.auth.quickDemoDesc}</p>
            </div>

            <div className="space-y-3">
              {ROLE_ORDER.map((role) => {
                const cred = DEMO_SAMPLE_CREDENTIALS[role];
                const roleInfo = t.portal.roles[role];
                const isPreferred = preferredRole === role;
                return (
                  <div
                    key={role}
                    className={`p-4 rounded-xl border transition-colors space-y-2.5 ${
                      isPreferred
                        ? 'bg-orange-50/50 border-[#EA580C]/50 ring-1 ring-[#EA580C]/15'
                        : 'bg-slate-50 border-slate-200 hover:border-[#0B1F3A]/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-lg text-white flex items-center justify-center shrink-0 ${
                            isPreferred ? 'bg-[#EA580C]' : 'bg-[#0B1F3A]'
                          }`}
                        >
                          {role === 'customer' && <User className="w-4 h-4" aria-hidden="true" />}
                          {role === 'professional' && (
                            <Wrench className="w-4 h-4" aria-hidden="true" />
                          )}
                          {role === 'admin' && (
                            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#0B1F3A]">{roleInfo.title}</p>
                          <p className="text-[11px] text-slate-500">{cred.fullName}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleFillSampleCredentials(role)}
                          className="px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1F3A] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t.auth.fillCredentialsBtn}
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void handleDirectRoleSignIn(role)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{t.auth.openRoleDashBtn}</span>
                          <ArrowRight
                            className={`w-3 h-3 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-0.5 pt-2 border-t border-slate-200/80">
                      <p>
                        <span className="text-slate-500">{t.auth.emailLabel}:</span>{' '}
                        <span className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                          {cred.email}
                        </span>
                      </p>
                      <p>
                        <span className="text-slate-500">{t.auth.demoPasscodeLabel}</span>{' '}
                        <span className="font-mono-tabular font-semibold text-[#EA580C]" dir="ltr">
                          {cred.samplePasscode}
                        </span>
                      </p>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-relaxed">{roleInfo.subtitle}</p>
                  </div>
                );
              })}
            </div>
          </aside>
        </motion.div>
      </div>
    </div>
  );
}
