import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AuthErrorCode,
  authService,
  isValidEmail,
  normalizeIndianPhone,
} from '../services/authService';
import { AuthSession, PendingAction, SelfRegisterRole } from '../types/sanad';

interface CreateAccountPageProps {
  preferredRole?: SelfRegisterRole;
  pendingAction: PendingAction | null;
  onRegisterSuccess: (session: AuthSession) => void;
  onSwitchToSignIn: () => void;
  onBackHome: () => void;
}

const SELF_REGISTER_ROLES: SelfRegisterRole[] = ['customer', 'professional'];

export function CreateAccountPage({
  preferredRole = 'customer',
  pendingAction,
  onRegisterSuccess,
  onSwitchToSignIn,
  onBackHome,
}: CreateAccountPageProps) {
  const { t, dir } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<SelfRegisterRole>(preferredRole);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [regError, setRegError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRole(preferredRole);
  }, [preferredRole]);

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
    setRegError('');
    const nextErrors: {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = t.auth.errors.INVALID_NAME;
    }
    if (!isValidEmail(email)) {
      nextErrors.email = t.auth.errors.INVALID_EMAIL;
    }
    const cleanedPhone = normalizeIndianPhone(phone);
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      nextErrors.phone = t.auth.errors.INVALID_PHONE;
    }
    if (password.length < 6) {
      nextErrors.password = t.auth.errors.INVALID_PASSWORD;
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = t.auth.errors.PASSWORD_MISMATCH;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await authService.register({
        fullName,
        email,
        phone,
        password,
        confirmPassword,
        role,
      });
      if (!result.ok || !result.session) {
        setRegError(mapAuthError(result.errorCode));
        return;
      }
      onRegisterSuccess(result.session);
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
            <span className="text-xs font-semibold text-[#0B1F3A]">{t.auth.registerTab}</span>
          </div>

          <button
            type="button"
            onClick={onSwitchToSignIn}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:text-white bg-white hover:bg-[#0B1F3A] border border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.auth.signInNav}</span>
          </button>
        </div>

        {/* Pending Action Context Banner */}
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
              onClick={onSwitchToSignIn}
              className="px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-orange-50 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              {t.auth.signInNav}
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
          {/* Left: Registration Form */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A]">
                  {t.auth.registerTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                  {t.auth.registerSubtitle}
                </p>
              </div>
            </div>

            {regError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{regError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.fullNameLabel} <span className="text-[#EA580C]">*</span>
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                        if (regError) setRegError('');
                      }}
                      placeholder={t.auth.fullNamePlaceholder}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      className={`w-full ps-10 pe-3.5 py-2.5 text-sm bg-white border rounded-xl text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                        fieldErrors.fullName ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                      }`}
                    />
                  </div>
                  {fieldErrors.fullName && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.phoneLabel} <span className="text-[#EA580C]">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                        if (regError) setRegError('');
                      }}
                      placeholder={t.auth.phonePlaceholder}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className={`w-full ps-10 pe-3.5 py-2.5 text-sm font-mono-tabular bg-white border rounded-xl text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                        fieldErrors.phone ? 'border-red-500 bg-red-50/20' : 'border-slate-300'
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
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
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      if (regError) setRegError('');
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

              {/* Public Self-Registration Role Selector (Customer or Service Professional ONLY) */}
              <div>
                <span className="block text-xs font-semibold text-[#0B1F3A] mb-2">
                  {t.auth.roleLabel} <span className="text-[#EA580C]">*</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SELF_REGISTER_ROLES.map((itemRole) => {
                    const active = role === itemRole;
                    const info = t.portal.roles[itemRole];
                    return (
                      <button
                        key={itemRole}
                        type="button"
                        onClick={() => setRole(itemRole)}
                        className={`p-3.5 rounded-xl border text-start transition-all cursor-pointer ${
                          active
                            ? 'border-[#EA580C] bg-orange-50/70 ring-1 ring-[#EA580C]/20'
                            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F3A]">
                          <span className={active ? 'text-[#EA580C]' : 'text-slate-500'}>
                            {itemRole === 'customer' ? (
                              <User className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Wrench className="w-4 h-4" aria-hidden="true" />
                            )}
                          </span>
                          <span>{info.title}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {info.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>{t.auth.adminNoSelfSignupNote}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="signup-password"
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
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      dir="ltr"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                        if (regError) setRegError('');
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

                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.confirmPasswordLabel} <span className="text-[#EA580C]">*</span>
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      dir="ltr"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                        if (regError) setRegError('');
                      }}
                      placeholder={t.auth.confirmPasswordPlaceholder}
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                      className={`w-full ps-10 pe-10 py-2.5 text-sm bg-white border rounded-xl text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                        fieldErrors.confirmPassword
                          ? 'border-red-500 bg-red-50/20'
                          : 'border-slate-300'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F3A] p-1 cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] active:scale-[0.99] disabled:opacity-60 rounded-xl shadow-xs transition-all cursor-pointer mt-2"
              >
                <span>{t.auth.registerBtn}</span>
                <ArrowRight
                  className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onSwitchToSignIn}
                className="text-xs sm:text-sm font-semibold text-[#0B1F3A] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer"
              >
                {t.auth.switchToSignIn}
              </button>
            </div>
          </div>

          {/* Right: Role Capabilities & Architecture Info */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                {t.portal.roles[role].title}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.portal.roles[role].subtitle}
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                {t.portal.roles[role].capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] mt-1.5 shrink-0" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2">
              <p className="text-xs font-bold text-[#0B1F3A]">{t.auth.securityArchTitle}</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {t.auth.securityArchDesc}
              </p>
            </div>
          </aside>
        </motion.div>
      </div>
    </div>
  );
}
