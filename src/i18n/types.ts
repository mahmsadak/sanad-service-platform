import { BookingStatus, PropertyType, ServiceCategory } from '../types/sanad';

export type LanguageCode = 'en' | 'ta' | 'ml' | 'te' | 'kn' | 'hi' | 'ar';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', dir: 'ltr' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', dir: 'ltr' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', dir: 'ltr' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
];

export interface TranslationDict {
  brand: {
    name: string;
    tagline: string;
  };
  nav: {
    services: string;
    howItWorks: string;
    bookings: string;
    demoPortal: string;
    contact: string;
    bookService: string;
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    findService: string;
    bookService: string;
    exploreDashboards: string;
    demoNote: string;
    imageCaptionSub: string;
    imageCaptionTitle: string;
    kpi1Title: string;
    kpi1Desc: string;
    kpi2Title: string;
    kpi2Desc: string;
    kpi3Title: string;
    kpi3Desc: string;
    kpi4Title: string;
    kpi4Desc: string;
  };
  categories: Record<'All' | ServiceCategory, string>;
  categoryCaptions: Record<ServiceCategory, string>;
  servicesSection: {
    popularEyebrow: string;
    popularTitle: string;
    popularHint: string;
    servicesCountSuffix: string;
    activeFilter: string;
    allTitle: string;
    allSubtitle: string;
    filterPlaceholder: string;
    noMatchPrefix: string;
    showAllBtn: string;
    sampleRateLabel: string;
    bookNow: string;
    pausedLabel: string;
  };
  servicesCatalog: Record<
    string,
    {
      name: string;
      description: string;
      durationLabel: string;
    }
  >;
  howItWorks: {
    eyebrow: string;
    title: string;
    steps: {
      num: string;
      title: string;
      desc: string;
    }[];
  };
  whyAndTestimonials: {
    whyEyebrow: string;
    whyTitle: string;
    whyDesc: string;
    scheduleVisit: string;
    pillars: {
      title: string;
      desc: string;
    }[];
    testimonialsEyebrow: string;
    testimonialsTitle: string;
    testimonialsHint: string;
    testimonials: {
      id: string;
      name: string;
      roleAndLocation: string;
      quote: string;
      serviceName: string;
      propertyType: PropertyType;
    }[];
  };
  propertyTypes: Record<
    PropertyType,
    {
      label: string;
      hint: string;
      primaryLabel: string;
      primaryPlaceholder: string;
      primaryError: string;
      secondaryLabel: string;
      secondaryPlaceholder: string;
      secondaryError: string;
      noteLabel: string;
      notePlaceholder: string;
    }
  >;
  statuses: Record<BookingStatus, string>;
  bookingsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    openDashboards: string;
    newBooking: string;
    allTab: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    bookServiceBtn: string;
    sampleRecordTag: string;
    estPrefix: string;
    detailsBtn: string;
    hideBtn: string;
    cancelBtn: string;
    confirmCancelBtn: string;
    keepBtn: string;
    issueReported: string;
    contactAndAddress: string;
    addressNotePrefix: string;
    assignedTechLabel: string;
    awaitingTech: string;
    clearFiltersBtn: string;
    progressTitle: string;
  };
  bookingModal: {
    titleForm: string;
    titleReview: string;
    titleConfirmed: string;
    subForm: string;
    subReview: string;
    subConfirmed: string;
    fixErrorsBanner: string;
    selectServiceLabel: string;
    propertyTypeLabel: string;
    addressSectionSuffix: string;
    tailoredNote: string;
    preferredDateLabel: string;
    preferredTimeLabel: string;
    customerNameLabel: string;
    customerNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    problemLabel: string;
    problemPlaceholder: string;
    summarySidebarTitle: string;
    summaryProperty: string;
    summaryDate: string;
    summaryTime: string;
    summaryBaseFee: string;
    summaryDemoNotice: string;
    reviewBtn: string;
    cancelBtn: string;
    errService: string;
    errDate: string;
    errTime: string;
    errName: string;
    errPhone: string;
    errProblem: string;
    reviewPropertyTitle: string;
    reviewScheduleTitle: string;
    reviewCustomerName: string;
    reviewPhone: string;
    reviewProblem: string;
    reviewNotice: string;
    editDetailsBtn: string;
    confirmGenerateBtn: string;
    confirmedHeading: string;
    confirmedDesc: string;
    demoIdLabel: string;
    copyBtn: string;
    copiedBtn: string;
    viewInBookingsBtn: string;
    openCustomerDashBtn: string;
    closeBtn: string;
    step1Label: string;
    step2Label: string;
    step3Label: string;
  };
  contactAndFooter: {
    eyebrow: string;
    title: string;
    desc: string;
    helplineLabel: string;
    emailLabel: string;
    deskLabel: string;
    deskAddress: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailFieldLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    recordedTitle: string;
    recordedDesc: string;
    sendAnotherBtn: string;
    errName: string;
    errEmail: string;
    errMessage: string;
    footerTagline: string;
    footerDisclaimer: string;
    footerAboutTitle: string;
    footerAboutDesc: string;
    footerQuickLinksTitle: string;
    footerContactTitle: string;
    footerCopyright: string;
  };
  portal: {
    backHome: string;
    roleSelectionBreadcrumb: string;
    dashboardBreadcrumbSuffix: string;
    roleSelectorBtn: string;
    disclaimer: string;
    resetSampleBtn: string;
    resetConfirmToast: string;
    loginTitle: string;
    loginSubtitle: string;
    optionalNameLabel: string;
    optionalNamePlaceholder: string;
    demoPersonaTag: string;
    sampleProfilePrefix: string;
    openRoleBtnPrefix: string;
    roles: Record<
      'customer' | 'professional' | 'admin',
      {
        title: string;
        defaultName: string;
        subtitle: string;
        capabilities: string[];
      }
    >;
    customerDash: {
      profileTag: string;
      welcomePrefix: string;
      sampleDetails: string;
      bookNewBtn: string;
      kpiTotal: string;
      kpiTotalDesc: string;
      kpiActive: string;
      kpiActiveDesc: string;
      kpiCompleted: string;
      kpiCompletedDesc: string;
      historyTitle: string;
      tabs: {
        all: string;
        active: string;
        completed: string;
        cancelled: string;
      };
      emptyMsg: string;
      techNotePrefix: string;
      viewProBtn: string;
      hideProBtn: string;
      rateReviewBtn: string;
      editReviewBtn: string;
      cancelBookingBtn: string;
      confirmCancelBtn: string;
      keepBtn: string;
      assignedTechLabel: string;
      serviceZoneLabel: string;
      yrsExpSuffix: string;
      trackRecordLabel: string;
      jobsSuffix: string;
      samplePhoneLabel: string;
      simulatedProfileNote: string;
      submittedReviewLabel: string;
      rateTitlePrefix: string;
      reviewPlaceholder: string;
      reviewError: string;
      submitReviewBtn: string;
      reviewSavedToast: string;
      cancelledToast: string;
    };
    proDash: {
      profileTag: string;
      sampleJobsSuffix: string;
      availabilityLabel: string;
      availableStatus: string;
      onBreakStatus: string;
      kpiAvailable: string;
      kpiAvailableDesc: string;
      kpiActive: string;
      kpiActiveDesc: string;
      kpiCompleted: string;
      kpiCompletedDesc: string;
      kpiEarnings: string;
      kpiEarningsDesc: string;
      filterByPropLabel: string;
      availableSectionTitle: string;
      noAvailableMsg: string;
      acceptBtn: string;
      rejectBtn: string;
      activeSectionTitle: string;
      noActiveMsg: string;
      phonePrefix: string;
      markAcceptedBtn: string;
      startWorkBtn: string;
      markCompletedBtn: string;
      notePlaceholder: string;
      saveNoteBtn: string;
      completedSectionTitle: string;
      totalEarningsPrefix: string;
      noCompletedMsg: string;
      sampleTag: string;
      customerReviewPrefix: string;
      noteSavedToast: string;
      statusUpdatedToast: string;
    };
    adminDash: {
      consoleTagPrefix: string;
      title: string;
      tabs: {
        overview: string;
        bookings: string;
        directory: string;
        reviewsSupport: string;
        catalog: string;
      };
      kpiCustomers: string;
      kpiCustomersDesc: string;
      kpiPros: string;
      kpiProsDesc: string;
      kpiTotalBookings: string;
      kpiTotalBookingsDesc: string;
      kpiActiveBookings: string;
      kpiActiveBookingsDesc: string;
      kpiCompletedBookings: string;
      kpiReviewedSuffix: string;
      chartStatusTitle: string;
      chartStatusDesc: string;
      chartPropertyTitle: string;
      chartPropertyDesc: string;
      openSupportPrefix: string;
      goToBookingsLink: string;
      manageBookingsTitle: string;
      allPropertiesOpt: string;
      allStatusesOpt: string;
      tableHeaders: {
        id: string;
        serviceProp: string;
        customer: string;
        schedule: string;
        sampleInr: string;
        assignPro: string;
        updateStatus: string;
      };
      unassignedOpt: string;
      noBookingsMatch: string;
      prosDirTitle: string;
      prosDirDesc: string;
      activeSuffix: string;
      doneSuffix: string;
      custDirTitle: string;
      custDirDesc: string;
      bookingSingular: string;
      bookingPlural: string;
      reviewsTitle: string;
      reviewsDesc: string;
      noReviewsMsg: string;
      technicianPrefix: string;
      ratedNoComment: string;
      supportTitle: string;
      supportDesc: string;
      markResolvedBtn: string;
      reopenBtn: string;
      catalogTitle: string;
      catalogDesc: string;
      catalogHeaders: {
        service: string;
        category: string;
        price: string;
        duration: string;
        availability: string;
      };
      activeBtn: string;
      pausedBtn: string;
      clearFiltersBtn: string;
      chartCategoryTitle: string;
      chartCategoryDesc: string;
    };
  };
}
