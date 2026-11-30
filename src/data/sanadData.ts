import {
  BookingRecord,
  DemoTechnician,
  PropertyType,
  ServiceCategory,
  ServiceItem,
  TestimonialItem,
} from '../types/sanad';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_sanad_technician_1796038524189.jpg';
export const DOORSTEP_COVERAGE_IMAGE_PATH =
  '/src/assets/images/sanad_doorstep_coverage_1796040883710.jpg';

export const CATEGORY_SHOWCASE_IMAGES: Record<
  ServiceCategory,
  { src: string; alt: string; caption: string }
> = {
  'Cooling & Appliances': {
    src: '/src/assets/images/service_ac_hvac_1796038524668.jpg',
    alt: 'Technician inspecting a split air conditioner inside a bright room',
    caption: 'AC, Washing Machine & Refrigerator Diagnostics',
  },
  'Electrical & Plumbing': {
    src: '/src/assets/images/service_electrical_plumbing_1796038526296.jpg',
    alt: 'Maintenance specialist fitting a kitchen tap and inspecting copper plumbing',
    caption: 'Wiring, Switchboards, Leakage & Tap Installations',
  },
  'Tech & Gadgets': {
    src: '/src/assets/images/service_electronics_repair_1796038526371.jpg',
    alt: 'Electronics specialist repairing a laptop and smartphone on an anti-static mat',
    caption: 'Laptop, TV & Mobile Screen or Battery Service',
  },
  'Home & Carpentry': {
    src: '/src/assets/images/service_home_care_1796038525009.jpg',
    alt: 'Clean modern living room with woodworking bench and freshly painted walls',
    caption: 'Carpentry, Deep Cleaning, Painting & Upkeep',
  },
};

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'electrical-repairs',
    name: 'Electrical repairs',
    category: 'Electrical & Plumbing',
    icon: 'zap',
    description:
      'Switchboard replacements, MCB tripping fixes, fan installation, inverter wiring, and fault tracing.',
    samplePriceInr: 299,
    durationLabel: '45–60 min',
    available: true,
    popular: true,
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    category: 'Electrical & Plumbing',
    icon: 'droplets',
    description:
      'Tap and mixer replacement, concealed leak checks, drain unclogging, and overhead tank fittings.',
    samplePriceInr: 349,
    durationLabel: '45–75 min',
    available: true,
    popular: true,
  },
  {
    id: 'ac-repair-installation',
    name: 'AC repair and installation',
    category: 'Cooling & Appliances',
    icon: 'wind',
    description:
      'Split and window AC foam-jet servicing, gas pressure check, PCB diagnostics, and uninstallation/mounting.',
    samplePriceInr: 599,
    durationLabel: '60–90 min',
    available: true,
    popular: true,
  },
  {
    id: 'washing-machine-repair',
    name: 'Washing machine repair',
    category: 'Cooling & Appliances',
    icon: 'disc',
    description:
      'Front-load and top-load drum balance, spin motor repair, inlet valve replacement, and drain pump clearing.',
    samplePriceInr: 449,
    durationLabel: '60 min',
    available: true,
  },
  {
    id: 'refrigerator-repair',
    name: 'Refrigerator repair',
    category: 'Cooling & Appliances',
    icon: 'thermometer',
    description:
      'Single, double-door, and inverter fridge cooling loss diagnostics, thermostat checks, and gasket replacement.',
    samplePriceInr: 449,
    durationLabel: '60 min',
    available: true,
  },
  {
    id: 'tv-repair',
    name: 'TV repair',
    category: 'Tech & Gadgets',
    icon: 'tv',
    description:
      'LED, QLED, and Smart TV backlight issues, HDMI/power board servicing, and secure wall-mount setup.',
    samplePriceInr: 499,
    durationLabel: '60 min',
    available: true,
  },
  {
    id: 'laptop-computer-repair',
    name: 'Laptop and computer repair',
    category: 'Tech & Gadgets',
    icon: 'laptop',
    description:
      'SSD/RAM upgrades, thermal paste servicing, keyboard and hinge repair, OS troubleshooting at your desk.',
    samplePriceInr: 549,
    durationLabel: '60–90 min',
    available: true,
    popular: true,
  },
  {
    id: 'mobile-phone-repair',
    name: 'Mobile phone repair',
    category: 'Tech & Gadgets',
    icon: 'smartphone',
    description:
      'Doorstep battery swap, charging port cleaning/replacement, speaker fix, and display glass diagnostics.',
    samplePriceInr: 399,
    durationLabel: '45 min',
    available: true,
  },
  {
    id: 'carpentry',
    name: 'Carpentry',
    category: 'Home & Carpentry',
    icon: 'hammer',
    description:
      'Door hinge alignment, cupboard lock fitting, study desk assembly, curtain rods, and wood hinge repair.',
    samplePriceInr: 399,
    durationLabel: '60 min',
    available: true,
  },
  {
    id: 'house-cleaning',
    name: 'House cleaning',
    category: 'Home & Carpentry',
    icon: 'sparkles',
    description:
      'Full kitchen degreasing, bathroom descaling, hostel room turnover, and deep floor sanitization.',
    samplePriceInr: 899,
    durationLabel: '2–3 hrs',
    available: true,
    popular: true,
  },
  {
    id: 'painting',
    name: 'Painting',
    category: 'Home & Carpentry',
    icon: 'paintbrush',
    description:
      'Single accent wall refresh, damp-wall putty touchups, interior room repainting, and wood polish.',
    samplePriceInr: 1499,
    durationLabel: 'Half / Full day',
    available: true,
  },
  {
    id: 'general-maintenance',
    name: 'General maintenance',
    category: 'Home & Carpentry',
    icon: 'wrench',
    description:
      'Multi-task handyman visit for wall drilling, shelf mounting, minor sealing, and seasonal home checkups.',
    samplePriceInr: 299,
    durationLabel: '45–60 min',
    available: true,
  },
];

export const PROPERTY_TYPES: {
  type: PropertyType;
  hint: string;
}[] = [
  { type: 'Home', hint: 'Apartments, villas & independent houses' },
  { type: 'Hostel Room', hint: 'Student hostels, PGs & shared dorms' },
  { type: 'Office', hint: 'Workspaces, clinics & retail shops' },
  { type: 'Remote/Rural', hint: 'Outskirts, farmhouses & rural pin codes' },
];

export const PREFERRED_TIME_SLOTS = [
  '09:00 AM – 11:00 AM',
  '11:30 AM – 01:30 PM',
  '02:30 PM – 04:30 PM',
  '05:00 PM – 07:00 PM',
];

export const SAMPLE_TECHNICIANS: DemoTechnician[] = [
  {
    id: 'tech-1',
    name: 'Rajesh Verma',
    specialty: 'AC, Refrigerator & Appliance Systems',
    zoneCoverage: 'Central & South Zones (Demo)',
    samplePhone: '98450 11220 (Sample)',
    experienceYears: 7,
    sampleJobsCompleted: 142,
    sampleRating: 4.9,
  },
  {
    id: 'tech-2',
    name: 'Kiran Kulkarni',
    specialty: 'Electrical Wiring & Plumbing',
    zoneCoverage: 'Urban & Hostel Clusters (Demo)',
    samplePhone: '98450 33441 (Sample)',
    experienceYears: 6,
    sampleJobsCompleted: 118,
    sampleRating: 4.8,
  },
  {
    id: 'tech-3',
    name: 'Deepak Sharma',
    specialty: 'Laptops, Mobile Phones & Smart TVs',
    zoneCoverage: 'Tech Parks & Campus Areas (Demo)',
    samplePhone: '98450 55662 (Sample)',
    experienceYears: 5,
    sampleJobsCompleted: 96,
    sampleRating: 4.9,
  },
  {
    id: 'tech-4',
    name: 'Meena Iyer',
    specialty: 'Deep Cleaning & Interior Care',
    zoneCoverage: 'City & Outskirts (Demo)',
    samplePhone: '98450 77883 (Sample)',
    experienceYears: 8,
    sampleJobsCompleted: 164,
    sampleRating: 4.9,
  },
  {
    id: 'tech-5',
    name: 'Vikram Singh',
    specialty: 'Carpentry, Painting & Rural Maintenance',
    zoneCoverage: 'Remote/Rural & Highway Belt (Demo)',
    samplePhone: '98450 99004 (Sample)',
    experienceYears: 9,
    sampleJobsCompleted: 89,
    sampleRating: 4.7,
  },
];

export const SAMPLE_CUSTOMERS: {
  id: string;
  name: string;
  phone: string;
  cityArea: string;
  primaryProperty: PropertyType;
  isDemoSample: boolean;
}[] = [
  {
    id: 'cust-1',
    name: 'Aarav Mehta',
    phone: '9876543210',
    cityArea: 'Sector 14, Bengaluru (Sample)',
    primaryProperty: 'Home',
    isDemoSample: true,
  },
  {
    id: 'cust-2',
    name: 'Neha Kapoor',
    phone: '9820112233',
    cityArea: 'MG Road, Bengaluru (Sample)',
    primaryProperty: 'Office',
    isDemoSample: true,
  },
  {
    id: 'cust-3',
    name: 'Suresh Gowda',
    phone: '9741008899',
    cityArea: 'NH-44 Devanahalli Belt (Sample)',
    primaryProperty: 'Remote/Rural',
    isDemoSample: true,
  },
  {
    id: 'cust-4',
    name: 'Rohan Deshmukh',
    phone: '9900112244',
    cityArea: 'Koramangala Hostel Block B (Sample)',
    primaryProperty: 'Hostel Room',
    isDemoSample: true,
  },
];

export const INITIAL_SUPPORT_REQUESTS: {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  isDemoSample?: boolean;
}[] = [
  {
    id: 'SUP-DEMO-101',
    name: 'Rohan Deshmukh',
    email: 'rohan.hostel@example.com',
    message: 'Can hostel residents book weekend laptop servicing after 5 PM? (Sample Inquiry)',
    status: 'Open',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    isDemoSample: true,
  },
  {
    id: 'SUP-DEMO-102',
    name: 'Neha Kapoor',
    email: 'neha.crest@example.com',
    message: 'Requesting monthly plumbing inspection rate estimate for a 20-seat office. (Sample Inquiry)',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    isDemoSample: true,
  },
];

export const SAMPLE_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    name: 'Ananya Krishnan',
    roleAndLocation: 'Product Designer · Indiranagar, Bengaluru (Sample)',
    propertyType: 'Home',
    serviceUsed: 'AC repair and installation',
    quote:
      'Our split AC stopped cooling right before a humid weekend. Through SANAD, the technician diagnosed a capacitor issue on the first visit and restored cooling within an hour without hidden charges.',
    sampleRating: 5,
  },
  {
    id: 'test-2',
    name: 'Rohan Deshmukh',
    roleAndLocation: 'M.Tech Student · Koramangala Hostel Block B (Sample)',
    propertyType: 'Hostel Room',
    serviceUsed: 'Laptop and computer repair',
    quote:
      'Most repair shops keep laptops for three days during exam week. Having a doorstep specialist replace my overheating fan and thermal paste right in my hostel common room saved two full study days.',
    sampleRating: 5,
  },
  {
    id: 'test-3',
    name: 'Farhan Siddiqui',
    roleAndLocation: 'Clinic Administrator · Devanahalli Outskirts (Sample)',
    propertyType: 'Remote/Rural',
    serviceUsed: 'Electrical repairs',
    quote:
      'Finding a reliable electrician outside city limits usually takes endless phone calls. SANAD accepted our remote location slot cleanly and fixed our main distribution board before evening hours.',
    sampleRating: 5,
  },
];

function getRelativeDateIso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export const INITIAL_DEMO_BOOKINGS: BookingRecord[] = [
  {
    id: 'SND-DEMO-4108',
    serviceId: 'ac-repair-installation',
    serviceName: 'AC repair and installation',
    samplePriceInr: 599,
    propertyType: 'Home',
    preferredDate: getRelativeDateIso(1),
    preferredTime: '11:30 AM – 01:30 PM',
    customerId: 'user-demo-customer',
    customerEmail: 'customer@sanad.demo',
    customerName: 'Aarav Mehta',
    contactNumber: '9876543210',
    address: 'Flat 304, Oakwood Residency, Sector 14',
    addressDetails: {
      primaryLabel: 'House / Flat No. & Building Name',
      primaryValue: 'Flat 304, Oakwood Residency',
      secondaryLabel: 'Street / Locality & PIN Code',
      secondaryValue: 'Sector 14, Bengaluru 560038',
    },
    problemDescription: 'Split AC indoor unit dripping water and blowing warm air.',
    status: 'Assigned',
    assignedTechnician: 'Rajesh Verma',
    technicianNotes: 'Sample demo assignment: carrying drainage pump & pressure gauge.',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    isDemoSample: true,
  },
  {
    id: 'SND-DEMO-3892',
    serviceId: 'laptop-computer-repair',
    serviceName: 'Laptop and computer repair',
    samplePriceInr: 549,
    propertyType: 'Hostel Room',
    preferredDate: getRelativeDateIso(0),
    preferredTime: '02:30 PM – 04:30 PM',
    customerId: 'user-demo-customer',
    customerEmail: 'customer@sanad.demo',
    customerName: 'Aarav Mehta',
    contactNumber: '9876543210',
    address: 'Room 212, Sunrise Student Hostel, University Road',
    addressDetails: {
      primaryLabel: 'Hostel / PG Name & Block',
      primaryValue: 'Sunrise Student Hostel, Block A',
      secondaryLabel: 'Room Number & Floor / Campus Area',
      secondaryValue: 'Room 212, 2nd Floor, University Road',
    },
    problemDescription: 'Laptop keyboard keys sticking and fan making loud grinding noise.',
    status: 'In Progress',
    assignedTechnician: 'Deepak Sharma',
    technicianNotes: 'Sample demo note: cleaning cooling fan and testing replacement flex.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    isDemoSample: true,
  },
  {
    id: 'SND-DEMO-3519',
    serviceId: 'plumbing',
    serviceName: 'Plumbing',
    samplePriceInr: 349,
    propertyType: 'Office',
    preferredDate: getRelativeDateIso(-3),
    preferredTime: '09:00 AM – 11:00 AM',
    customerId: 'cust-2',
    customerEmail: 'neha.crest@example.com',
    customerName: 'Neha Kapoor',
    contactNumber: '9820112233',
    address: 'Suite 4B, Crest Workspace, MG Road',
    addressDetails: {
      primaryLabel: 'Company / Workspace Name',
      primaryValue: 'Crest Workspace',
      secondaryLabel: 'Suite / Floor & Commercial Complex',
      secondaryValue: 'Suite 4B, MG Road',
    },
    problemDescription: 'Pantry sink tap leaking continuously from spindle joint.',
    status: 'Completed',
    assignedTechnician: 'Kiran Kulkarni',
    technicianNotes: 'Sample demo note: replaced cartridge washer and tested pressure.',
    customerRating: 5,
    customerReview: 'Prompt pantry tap fix before office hours started. Clean work. (Sample)',
    reviewedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    isDemoSample: true,
  },
  {
    id: 'SND-DEMO-4290',
    serviceId: 'electrical-repairs',
    serviceName: 'Electrical repairs',
    samplePriceInr: 299,
    propertyType: 'Remote/Rural',
    preferredDate: getRelativeDateIso(2),
    preferredTime: '05:00 PM – 07:00 PM',
    customerId: 'cust-3',
    customerEmail: 'suresh.rural@example.com',
    customerName: 'Suresh Gowda',
    contactNumber: '9741008899',
    address: 'Plot 19, Green Valley Orchards, NH-44 Bypass',
    addressDetails: {
      primaryLabel: 'Village / Panchayat / Locality Name',
      primaryValue: 'Green Valley Orchards, Plot 19',
      secondaryLabel: 'Taluk / District & Nearest Highway / Milestone',
      secondaryValue: 'Devanahalli Taluk, NH-44 Bypass',
    },
    problemDescription: 'Sub-meter MCB trips whenever water pump starts.',
    status: 'Requested',
    assignedTechnician: null,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    isDemoSample: true,
  },
  {
    id: 'SND-DEMO-3340',
    serviceId: 'house-cleaning',
    serviceName: 'House cleaning',
    samplePriceInr: 899,
    propertyType: 'Home',
    preferredDate: getRelativeDateIso(-5),
    preferredTime: '09:00 AM – 11:00 AM',
    customerId: 'user-demo-customer',
    customerEmail: 'customer@sanad.demo',
    customerName: 'Aarav Mehta',
    contactNumber: '9876543210',
    address: 'Flat 304, Oakwood Residency, Sector 14',
    addressDetails: {
      primaryLabel: 'House / Flat No. & Building Name',
      primaryValue: 'Flat 304, Oakwood Residency',
      secondaryLabel: 'Street / Locality & PIN Code',
      secondaryValue: 'Sector 14, Bengaluru 560038',
    },
    problemDescription: 'Deep kitchen degreasing and two bathroom descaling.',
    status: 'Completed',
    assignedTechnician: 'Meena Iyer',
    technicianNotes: 'Sample demo note: completed deep kitchen & bathroom sanitization.',
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    isDemoSample: true,
  },
];

export const STORAGE_KEYS = {
  BOOKINGS: 'sanad_demo_bookings_v1',
  SERVICES: 'sanad_demo_services_v1',
  SESSION: 'sanad_demo_session_v1',
  SUPPORT: 'sanad_demo_support_v1',
  TECH_AVAILABLE: 'sanad_demo_tech_available_v1',
  AUTH_USERS: 'sanad_demo_auth_users_v1',
  AUTH_SESSION: 'sanad_demo_auth_session_v1',
};

export function generateDemoBookingId(existingIds: string[] = []): string {
  const existing = new Set(existingIds);
  let candidate = '';
  let attempts = 0;
  do {
    const num = Math.floor(1000 + Math.random() * 9000);
    candidate = `SND-DEMO-${num}`;
    attempts += 1;
  } while (existing.has(candidate) && attempts < 50);

  if (existing.has(candidate)) {
    candidate = `SND-DEMO-${Date.now().toString().slice(-5)}`;
  }
  return candidate;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
