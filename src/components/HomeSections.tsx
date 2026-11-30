import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Home,
  Mail,
  MapPin,
  Phone,
  Search,
  Star,
  Trees,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useState } from 'react';
import {
  CATEGORY_SHOWCASE_IMAGES,
  DOORSTEP_COVERAGE_IMAGE_PATH,
  HERO_IMAGE_PATH,
  formatInr,
} from '../data/sanadData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedCategory,
  getTranslatedPropertyLabel,
} from '../i18n/translations';
import { AuthSession, ServiceCategory, ServiceItem } from '../types/sanad';
import { ResilientImage } from './ResilientImage';
import { ServiceIcon } from './ServiceIcon';

interface HeroSectionProps {
  currentUser: AuthSession | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenBooking: (serviceId?: string) => void;
  onOpenAcceptJob: () => void;
  onOpenSignIn: () => void;
  onOpenCreateAccount: () => void;
  onOpenDashboard: () => void;
  onLogout: () => void;
}

export function HeroSection({
  currentUser,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenBooking,
  onOpenAcceptJob,
  onOpenSignIn,
  onOpenCreateAccount,
  onOpenDashboard,
  onLogout,
}: HeroSectionProps) {
  const { t, dir } = useLanguage();
  const canBook = !currentUser || currentUser.role === 'customer';
  const canAcceptJob = !currentUser || currentUser.role === 'professional';

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section
      id="top"
      className="relative bg-white border-b border-slate-200 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,rgba(234,88,12,0.06),transparent_55%)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Content Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
              {t.hero.eyebrow}
            </p>

            <h1
              className="font-display font-extrabold text-[#0B1F3A] tracking-tight leading-[1.1] mt-3 text-balance"
              style={{ fontSize: 'clamp(2.2rem, 3.9vw, 3.55rem)' }}
            >
              {t.hero.heading}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mt-4 max-w-xl">
              {t.hero.subtitle}
            </p>

            {/* Service Search Bar */}
            <form
              onSubmit={handleFormSubmit}
              className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-xl"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label={t.hero.searchPlaceholder}
                  className="w-full ps-10 pe-9 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl text-[#0B1F3A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-[#EA580C] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label={t.bookingsSection.clearFiltersBtn}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0B1F3A] rounded-md cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-5 py-3 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132D52] active:scale-[0.98] rounded-xl shadow-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.findService}
              </button>
            </form>

            {/* Primary CTA & Auth / Dashboard Links */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {canBook && (
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-xl shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.bookService}</span>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform duration-150 ${
                      dir === 'rtl'
                        ? 'rotate-180 group-hover:-translate-x-0.5'
                        : 'group-hover:translate-x-0.5'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}

              {canAcceptJob && (
                <button
                  type="button"
                  onClick={onOpenAcceptJob}
                  className="group inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132D52] rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.acceptJobBtn}</span>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform duration-150 ${
                      dir === 'rtl'
                        ? 'rotate-180 group-hover:-translate-x-0.5'
                        : 'group-hover:translate-x-0.5'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}

              {!currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={onOpenSignIn}
                    className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#EA580C] bg-slate-100 hover:bg-orange-50/80 border border-slate-200 hover:border-orange-200 rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.auth.signInNav}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCreateAccount}
                    className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-[#0B1F3A] bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.auth.createAccountNav}</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="group inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132D52] rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {t.portal.roles[currentUser.role].title} {t.portal.dashboardBreadcrumbSuffix}
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform duration-150 ${
                        dir === 'rtl'
                          ? 'rotate-180 group-hover:-translate-x-0.5'
                          : 'group-hover:translate-x-0.5'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center px-3.5 py-3.5 text-xs font-semibold text-slate-600 hover:text-red-700 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.auth.logoutBtn}
                  </button>
                </>
              )}
            </div>

            <p className="text-xs text-slate-500 mt-4">
              {currentUser
                ? `${t.auth.loggedInAsPrefix} ${currentUser.fullName} · ${t.portal.roles[currentUser.role].title} (${t.auth.demoAuthBadge}) · `
                : ''}
              {t.hero.demoNote}
            </p>
          </motion.div>

          {/* Right Media Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[360px] rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100">
              <ResilientImage
                src={HERO_IMAGE_PATH}
                alt={t.brand.tagline}
                fallbackTitle={t.brand.name}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F3A]/95 via-[#0B1F3A]/55 to-transparent p-5 sm:p-6">
                <p className="text-xs font-semibold text-orange-300">{t.hero.imageCaptionSub}</p>
                <p className="font-display text-sm sm:text-base font-semibold text-white mt-1 leading-snug">
                  {t.hero.imageCaptionTitle}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Summary Strip below Hero Split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-2xl divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-slate-200 bg-slate-50/80 shadow-2xs">
          <div className="p-4 sm:p-5">
            <p className="font-mono-tabular text-xl font-bold text-[#0B1F3A]">{t.hero.kpi1Title}</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.hero.kpi1Desc}</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-mono-tabular text-xl font-bold text-[#0B1F3A]">{t.hero.kpi2Title}</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.hero.kpi2Desc}</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-mono-tabular text-xl font-bold text-[#EA580C]">{t.hero.kpi3Title}</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.hero.kpi3Desc}</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-mono-tabular text-xl font-bold text-[#0B1F3A]">{t.hero.kpi4Title}</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.hero.kpi4Desc}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- SERVICES & POPULAR CATEGORIES SECTION ---------------- */
interface ServicesSectionProps {
  services: ServiceItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: 'All' | ServiceCategory;
  onSelectCategory: (cat: 'All' | ServiceCategory) => void;
  onBookService: (serviceId: string) => void;
  canBook?: boolean;
}

const CATEGORIES: ('All' | ServiceCategory)[] = [
  'All',
  'Electrical & Plumbing',
  'Cooling & Appliances',
  'Tech & Gadgets',
  'Home & Carpentry',
];

const SHOWCASE_ORDER: ServiceCategory[] = [
  'Cooling & Appliances',
  'Electrical & Plumbing',
  'Tech & Gadgets',
  'Home & Carpentry',
];

export function ServicesSection({
  services,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onBookService,
  canBook = true,
}: ServicesSectionProps) {
  const { t } = useLanguage();
  const q = searchQuery.trim().toLowerCase();

  const filteredServices = services.filter((service) => {
    const matchesCategory =
      selectedCategory === 'All' || service.category === selectedCategory;
    const translated = getServiceTranslation(
      service.id,
      service.name,
      service.description,
      service.durationLabel,
      t
    );
    const localizedCat = getTranslatedCategory(service.category, t);

    const matchesSearch =
      !q ||
      service.name.toLowerCase().includes(q) ||
      service.description.toLowerCase().includes(q) ||
      service.category.toLowerCase().includes(q) ||
      translated.name.toLowerCase().includes(q) ||
      translated.description.toLowerCase().includes(q) ||
      localizedCat.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="services" className="py-16 sm:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Popular Service Categories Visual Strip */}
        <div className="mb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                {t.servicesSection.popularEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 text-balance">
                {t.servicesSection.popularTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500">{t.servicesSection.popularHint}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SHOWCASE_ORDER.map((category) => {
              const asset = CATEGORY_SHOWCASE_IMAGES[category];
              const isSelected = selectedCategory === category;
              const count = services.filter((s) => s.category === category).length;
              const categoryTitle = getTranslatedCategory(category, t);

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? 'All' : category)}
                  className={`group text-start rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer bg-white hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? 'border-[#EA580C] ring-2 ring-[#EA580C]/20 shadow-sm'
                      : 'border-slate-200 hover:border-[#0B1F3A]/40'
                  }`}
                >
                  <div className="aspect-4/3 overflow-hidden bg-slate-100">
                    <ResilientImage
                      src={asset.src}
                      alt={categoryTitle}
                      fallbackTitle={categoryTitle}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular">
                        {count} {t.servicesSection.servicesCountSuffix}
                      </span>
                      {isSelected && (
                        <span className="font-semibold text-[#EA580C]">
                          {t.servicesSection.activeFilter}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B1F3A] group-hover:text-[#EA580C] transition-colors mt-1">
                      {categoryTitle}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {t.categoryCaptions[category]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Full 12-Service Catalog Header + Controls */}
        <div className="pt-12 border-t border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                {t.servicesSection.allTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{t.servicesSection.allSubtitle}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.servicesSection.filterPlaceholder}
                  aria-label={t.servicesSection.filterPlaceholder}
                  className="w-full sm:w-64 ps-9 pe-8 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label={t.bookingsSection.clearFiltersBtn}
                    className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0B1F3A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label={t.servicesSection.allTitle}
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit mb-8"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  {getTranslatedCategory(category, t)}
                </button>
              );
            })}
          </div>

          {/* 12 Service Cards Grid */}
          {filteredServices.length === 0 ? (
            <div className="p-10 rounded-2xl border border-slate-200 bg-slate-50 text-center">
              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Search className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="font-display text-base font-semibold text-[#0B1F3A]">
                {t.servicesSection.noMatchPrefix} &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onSelectCategory('All');
                }}
                className="mt-4 px-5 py-2.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] active:scale-[0.98] rounded-lg transition-all cursor-pointer"
              >
                {t.servicesSection.showAllBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredServices.map((service) => {
                const localized = getServiceTranslation(
                  service.id,
                  service.name,
                  service.description,
                  service.durationLabel,
                  t
                );
                return (
                  <article
                    key={service.id}
                    className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white hover:border-[#0B1F3A]/35 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#0B1F3A]/5 text-[#0B1F3A] group-hover:bg-[#EA580C] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200">
                          <ServiceIcon iconKey={service.icon} className="w-5 h-5" />
                        </div>
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          {getTranslatedCategory(service.category, t)}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#0B1F3A] mt-4">
                        {localized.name}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                        {localized.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-slate-500">
                          {t.servicesSection.sampleRateLabel} · {localized.durationLabel}
                        </p>
                        <p className="font-mono-tabular text-base font-bold text-[#0B1F3A] mt-0.5">
                          {formatInr(service.samplePriceInr)}
                        </p>
                      </div>

                      {service.available ? (
                        canBook ? (
                          <button
                            type="button"
                            onClick={() => onBookService(service.id)}
                            className="px-4 py-2.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.servicesSection.bookNow}
                          </button>
                        ) : (
                          <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md whitespace-nowrap">
                            {t.portal.adminDash.activeBtn}
                          </span>
                        )
                      ) : (
                        <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                          {t.servicesSection.pausedLabel}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- HOW IT WORKS SECTION ---------------- */
export function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
            {t.howItWorks.eyebrow}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 text-balance">
            {t.howItWorks.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.howItWorks.steps.map((step) => (
            <div
              key={step.num}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#0B1F3A]/30 hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-2xl font-bold text-[#EA580C]">
                    {step.num}
                  </span>
                  <div className="h-px flex-1 bg-slate-100" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B1F3A] mt-4">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- WHY CHOOSE SANAD + TESTIMONIALS ---------------- */
export function WhyAndTestimonialsSection({
  onOpenBooking,
  canBook = true,
}: {
  onOpenBooking: () => void;
  canBook?: boolean;
}) {
  const { t, dir } = useLanguage();

  const pillarIcons = [
    <Home key="home" className="w-5 h-5 text-orange-400 mb-3" aria-hidden="true" />,
    <Trees key="trees" className="w-5 h-5 text-orange-400 mb-3" aria-hidden="true" />,
    <Building2 key="bld" className="w-5 h-5 text-orange-400 mb-3" aria-hidden="true" />,
    <CheckCircle2 key="chk" className="w-5 h-5 text-orange-400 mb-3" aria-hidden="true" />,
  ];

  return (
    <section className="py-16 sm:py-20 bg-white border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        {/* Why Choose SANAD */}
        <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-10 lg:p-12 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                  {t.whyAndTestimonials.whyEyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2 text-balance">
                  {t.whyAndTestimonials.whyTitle}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mt-3">
                  {t.whyAndTestimonials.whyDesc}
                </p>
                {canBook && (
                  <button
                    type="button"
                    onClick={onOpenBooking}
                    className="group mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] rounded-lg transition-all duration-150 cursor-pointer"
                  >
                    <span>{t.whyAndTestimonials.scheduleVisit}</span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform duration-150 ${
                        dir === 'rtl'
                          ? 'rotate-180 group-hover:-translate-x-0.5'
                          : 'group-hover:translate-x-0.5'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>

              <div className="aspect-16/9 rounded-xl overflow-hidden border border-white/10 bg-[#132D52]">
                <ResilientImage
                  src={DOORSTEP_COVERAGE_IMAGE_PATH}
                  alt={t.whyAndTestimonials.whyTitle}
                  fallbackTitle={t.brand.name}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {t.whyAndTestimonials.pillars.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="p-5 sm:p-6 rounded-xl bg-white/[0.06] border border-white/10 flex flex-col justify-between"
                >
                  <div>
                    {pillarIcons[idx]}
                    <h3 className="font-display text-base font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Customer Testimonials */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                {t.whyAndTestimonials.testimonialsEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
                {t.whyAndTestimonials.testimonialsTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500">{t.whyAndTestimonials.testimonialsHint}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.whyAndTestimonials.testimonials.map((item) => (
              <blockquote
                key={item.id}
                className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5" aria-label="5 out of 5 sample rating">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#EA580C] text-[#EA580C]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">
                      {getTranslatedPropertyLabel(item.propertyType, t)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <footer className="mt-5 pt-4 border-t border-slate-200">
                  <p className="font-display text-sm font-bold text-[#0B1F3A]">{item.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.roleAndLocation}</p>
                  <p className="text-xs font-medium text-[#EA580C] mt-1">{item.serviceName}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- CONTACT SECTION & FOOTER ---------------- */
export function ContactAndFooterSection({
  onOpenBooking,
  onOpenPortal,
  onOpenSignIn,
  onOpenCreateAccount,
  onNavigateSection,
  onSubmitSupportRequest,
  canBook = true,
}: {
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onOpenSignIn?: () => void;
  onOpenCreateAccount?: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSubmitSupportRequest: (payload: { name: string; email: string; message: string }) => void;
  canBook?: boolean;
}) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (name.trim().length < 2) {
      setFormError(t.contactAndFooter.errName);
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setFormError(t.contactAndFooter.errEmail);
      return;
    }
    if (message.trim().length < 6) {
      setFormError(t.contactAndFooter.errMessage);
      return;
    }
    onSubmitSupportRequest({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      <section id="contact" className="py-16 sm:py-20 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                {t.contactAndFooter.eyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 text-balance">
                {t.contactAndFooter.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">
                {t.contactAndFooter.desc}
              </p>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">{t.contactAndFooter.helplineLabel}</dt>
                    <dd className="font-mono-tabular font-semibold text-[#0B1F3A]" dir="ltr">
                      +91 80 4100 2299
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">{t.contactAndFooter.emailLabel}</dt>
                    <dd className="font-semibold text-[#0B1F3A]" dir="ltr">
                      support@sanad-demo.example
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">{t.contactAndFooter.deskLabel}</dt>
                    <dd className="text-slate-700">{t.contactAndFooter.deskAddress}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200">
                {submitted ? (
                  <div className="py-6 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                      {t.contactAndFooter.recordedTitle}
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      {t.contactAndFooter.recordedDesc}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-lg transition-colors cursor-pointer"
                      >
                        {t.contactAndFooter.sendAnotherBtn}
                      </button>
                      <button
                        type="button"
                        onClick={onOpenPortal}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] rounded-lg transition-colors cursor-pointer"
                      >
                        {t.nav.demoPortal}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                      {t.contactAndFooter.formTitle}
                    </h3>

                    {formError && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                        >
                          {t.contactAndFooter.nameLabel}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder={t.contactAndFooter.namePlaceholder}
                          required
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                        >
                          {t.contactAndFooter.emailFieldLabel}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder={t.contactAndFooter.emailPlaceholder}
                          required
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        {t.contactAndFooter.messageLabel}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder={t.contactAndFooter.messagePlaceholder}
                        required
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#EA580C] active:scale-[0.98] rounded-lg transition-all duration-150 cursor-pointer"
                    >
                      {t.contactAndFooter.submitBtn}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0B1F3A] text-slate-300 pt-12 pb-8 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            {/* About SANAD Column */}
            <div className="md:col-span-5">
              <p className="font-display text-xl font-extrabold text-white tracking-tight">
                {t.brand.name}
              </p>
              <p className="text-xs font-medium text-orange-400 mt-1">
                {t.contactAndFooter.footerTagline}
              </p>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-5">
                {t.contactAndFooter.footerAboutTitle}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed mt-2 max-w-md">
                {t.contactAndFooter.footerAboutDesc}
              </p>
            </div>

            {/* Platform Navigation Column */}
            <div className="md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.contactAndFooter.footerQuickLinksTitle}
              </p>
              <ul className="mt-3 space-y-2.5 text-xs font-medium">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('services')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.services}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('how-it-works')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.howItWorks}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('bookings')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.bookings}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenPortal}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.dashboard}
                  </button>
                </li>
                {onOpenSignIn && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenSignIn}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t.auth.signInNav}
                    </button>
                  </li>
                )}
                {onOpenCreateAccount && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCreateAccount}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t.auth.createAccountNav}
                    </button>
                  </li>
                )}
                {canBook && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenBooking}
                      className="text-orange-400 hover:text-orange-300 font-semibold transition-colors cursor-pointer"
                    >
                      {t.nav.bookService}
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {/* Contact Column */}
            <div className="md:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.contactAndFooter.footerContactTitle}
              </p>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-orange-400 shrink-0" aria-hidden="true" />
                  <span className="font-mono-tabular" dir="ltr">
                    +91 80 4100 2299
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-orange-400 shrink-0" aria-hidden="true" />
                  <span dir="ltr">support@sanad-demo.example</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin
                    className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{t.contactAndFooter.deskAddress}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-slate-400">
            <p>{t.contactAndFooter.footerCopyright}</p>
            <p className="max-w-xl">{t.contactAndFooter.footerDisclaimer}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
