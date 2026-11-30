import {
  BarChart3,
  Briefcase,
  ClipboardList,
  LogOut,
  MessageSquare,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  PROPERTY_TYPES,
  SAMPLE_CUSTOMERS,
  SAMPLE_TECHNICIANS,
  formatInr,
} from '../../data/sanadData';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getServiceTranslation,
  getTranslatedCategory,
  getTranslatedPropertyLabel,
  getTranslatedStatus,
} from '../../i18n/translations';
import {
  AccountStatus,
  AuthSession,
  BookingRecord,
  BookingStatus,
  DemoRole,
  DemoUserAccount,
  PropertyType,
  ServiceCategory,
  ServiceItem,
  SupportRequest,
} from '../../types/sanad';

type AdminTab =
  | 'overview'
  | 'customers'
  | 'professionals'
  | 'bookings'
  | 'catalog'
  | 'reviews_support';

const CATEGORY_LIST: ServiceCategory[] = [
  'Cooling & Appliances',
  'Electrical & Plumbing',
  'Tech & Gadgets',
  'Home & Carpentry',
];

interface AdminDashboardProps {
  currentUser: AuthSession;
  demoUsers: DemoUserAccount[];
  bookings: BookingRecord[];
  services: ServiceItem[];
  supportRequests: SupportRequest[];
  onUpdateBooking: (bookingId: string, patch: Partial<BookingRecord>) => void;
  onUpdateService: (serviceId: string, patch: Partial<ServiceItem>) => void;
  onUpdateSupportStatus: (supportId: string, status: 'Open' | 'Resolved') => void;
  onUpdateUserAccount: (
    userId: string,
    patch: Partial<Pick<DemoUserAccount, 'role' | 'status' | 'fullName'>>
  ) => void;
  onLogout: () => void;
  onNotify: (msg: string) => void;
}

export function AdminDashboard({
  currentUser,
  demoUsers,
  bookings,
  services,
  supportRequests,
  onUpdateBooking,
  onUpdateService,
  onUpdateSupportStatus,
  onUpdateUserAccount,
  onLogout,
  onNotify,
}: AdminDashboardProps) {
  const { t } = useLanguage();
  const a = t.portal.adminDash;

  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [propertyFilter, setPropertyFilter] = useState<'All' | PropertyType>('All');

  // Combine seeded technicians + registered active professional accounts
  const proMap = new Map(
    SAMPLE_TECHNICIANS.map((tech) => [
      tech.name.toLowerCase(),
      {
        id: tech.id,
        name: tech.name,
        specialty: tech.specialty,
        zoneCoverage: tech.zoneCoverage,
        sampleRating: tech.sampleRating,
      },
    ])
  );
  for (const u of demoUsers) {
    if (u.role === 'professional' && u.status === 'active') {
      const key = u.fullName.toLowerCase();
      if (!proMap.has(key)) {
        proMap.set(key, {
          id: u.id,
          name: u.fullName,
          specialty: t.portal.roles.professional.title,
          zoneCoverage: 'Registered Demo Pro',
          sampleRating: 4.9,
        });
      }
    }
  }
  const allProfessionals = Array.from(proMap.values());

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
  for (const u of demoUsers) {
    if (u.role === 'customer' && !customerMap.has(u.phone)) {
      customerMap.set(u.phone, {
        name: u.fullName,
        phone: u.phone,
        area: u.email,
        property: 'Home',
        bookingCount: 0,
      });
    }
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

  const customerAccounts = demoUsers.filter((u) => u.role === 'customer');
  const professionalAndStaffAccounts = demoUsers.filter((u) => u.role !== 'customer');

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
    {
      id: 'customers',
      label: `${a.tabs.customers} (${allCustomers.length})`,
      icon: Users,
    },
    {
      id: 'professionals',
      label: `${a.tabs.professionals} (${allProfessionals.length})`,
      icon: UserCheck,
    },
    {
      id: 'bookings',
      label: `${a.tabs.bookings} (${bookings.length})`,
      icon: ClipboardList,
    },
    { id: 'catalog', label: a.tabs.catalog, icon: Briefcase },
    {
      id: 'reviews_support',
      label: `${a.tabs.reviewsSupport} (${openSupportCount})`,
      icon: MessageSquare,
    },
  ];

  const renderUserAccountsTable = (
    title: string,
    desc: string,
    accounts: DemoUserAccount[]
  ) => (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-bold text-[#0B1F3A]">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
        </div>
        <span className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
          {t.auth.demoPrototypeLabel}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold">
              <th className="py-3 px-4 text-start">{t.auth.fullNameLabel}</th>
              <th className="py-3 px-4 text-start">{t.auth.emailLabel}</th>
              <th className="py-3 px-4 text-start">{t.auth.phoneLabel}</th>
              <th className="py-3 px-4 text-start">{t.auth.roleLabel}</th>
              <th className="py-3 px-4 text-start">{t.portal.proDash.availabilityLabel}</th>
              <th className="py-3 px-4 text-start">{a.tableHeaders.updateStatus}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {accounts.map((u) => {
              const isSelf = u.id === currentUser.userId;
              const nextStatus: AccountStatus = u.status === 'active' ? 'suspended' : 'active';
              return (
                <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0B1F3A]">{u.fullName}</p>
                    {u.isDemoSample && (
                      <span className="text-[11px] text-slate-500">{t.portal.demoOnlyBadge}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-700" dir="ltr">
                    {u.email}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-600" dir="ltr">
                    {u.phone}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`${t.auth.roleLabel} ${u.fullName}`}
                      disabled={isSelf}
                      value={u.role}
                      onChange={(e) => {
                        onUpdateUserAccount(u.id, { role: e.target.value as DemoRole });
                        onNotify(t.auth.rbac.userUpdatedToast);
                      }}
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-[#0B1F3A] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="customer">{t.portal.roles.customer.title}</option>
                      <option value="professional">{t.portal.roles.professional.title}</option>
                      <option value="admin">{t.portal.roles.admin.title}</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {u.status === 'active'
                        ? t.auth.rbac.statusActive
                        : t.auth.rbac.statusSuspended}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {isSelf ? (
                      <span className="text-[11px] font-medium text-slate-500">
                        {t.auth.rbac.selfAccountNote}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateUserAccount(u.id, { status: nextStatus });
                          onNotify(t.auth.rbac.userUpdatedToast);
                        }}
                        className={`px-3 py-1.5 text-[11px] font-semibold rounded-md border cursor-pointer transition-colors ${
                          u.status === 'active'
                            ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {u.status === 'active'
                          ? t.auth.rbac.suspendBtn
                          : t.auth.rbac.activateBtn}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
      {/* Top SaaS Console Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-xs font-semibold text-[#EA580C]">
            {a.consoleTagPrefix} {currentUser.fullName} · {t.auth.demoPrototypeLabel}
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A] mt-0.5">
            {a.title}
          </h1>
        </div>
        <div className="text-xs text-slate-500 font-mono-tabular">
          {bookings.length} {a.kpiTotalBookings} · {openSupportCount}{' '}
          {a.openSupportPrefix.replace(':', '')}
        </div>
      </div>

      {/* SaaS Workspace Layout: Left Sidebar + Main Viewport */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 space-y-3">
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

          <button
            type="button"
            onClick={onLogout}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.auth.logoutBtn}</span>
          </button>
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
                {allProfessionals.length}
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

          {/* TAB 1: ADMIN OVERVIEW & CHARTS */}
          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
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
                      {a.openSupportPrefix}{' '}
                      <strong className="font-mono-tabular text-[#0B1F3A]">
                        {openSupportCount}
                      </strong>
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

          {/* TAB 2: MANAGE CUSTOMER ACCOUNTS */}
          {adminTab === 'customers' && (
            <div className="space-y-6">
              {renderUserAccountsTable(
                a.customerAccountsTitle,
                a.customerAccountsDesc,
                customerAccounts
              )}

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

          {/* TAB 3: MANAGE PROFESSIONAL ACCOUNTS */}
          {adminTab === 'professionals' && (
            <div className="space-y-6">
              {renderUserAccountsTable(
                a.professionalAccountsTitle,
                a.professionalAccountsDesc,
                professionalAndStaffAccounts
              )}

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-4 sm:p-5 border-b border-slate-200">
                  <h2 className="font-display text-sm font-bold text-[#0B1F3A]">{a.prosDirTitle}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{a.prosDirDesc}</p>
                </div>
                <div className="divide-y divide-slate-200">
                  {allProfessionals.map((tech) => {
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
                      <div
                        key={tech.id}
                        className="p-4 flex items-start justify-between gap-3 text-xs"
                      >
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
            </div>
          )}

          {/* TAB 4: MANAGE ALL BOOKINGS */}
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
                                {allProfessionals.map((tech) => (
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

          {/* TAB 5: MANAGE SERVICES & SAMPLE INR RATES */}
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

          {/* TAB 6: MANAGE REVIEWS & SUPPORT TICKETS */}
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
        </div>
      </div>
    </motion.div>
  );
}
