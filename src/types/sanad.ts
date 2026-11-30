export type PropertyType = 'Home' | 'Hostel Room' | 'Office' | 'Remote/Rural';

export type BookingStatus =
  | 'Requested'
  | 'Assigned'
  | 'Accepted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type DemoRole = 'customer' | 'professional' | 'admin';

export type SelfRegisterRole = 'customer' | 'professional';

export type PendingAction =
  | { type: 'book'; serviceId?: string }
  | { type: 'accept_job' }
  | { type: 'dashboard'; role?: DemoRole };

export type ServiceCategory =
  | 'Electrical & Plumbing'
  | 'Cooling & Appliances'
  | 'Tech & Gadgets'
  | 'Home & Carpentry';

export type ServiceIconKey =
  | 'zap'
  | 'droplets'
  | 'wind'
  | 'disc'
  | 'thermometer'
  | 'tv'
  | 'laptop'
  | 'smartphone'
  | 'hammer'
  | 'sparkles'
  | 'paintbrush'
  | 'wrench';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  icon: ServiceIconKey;
  description: string;
  samplePriceInr: number;
  durationLabel: string;
  available: boolean;
  popular?: boolean;
}

export interface BookingRecord {
  id: string;
  serviceId: string;
  serviceName: string;
  samplePriceInr: number;
  propertyType: PropertyType;
  preferredDate: string;
  preferredTime: string;
  customerId?: string;
  customerEmail?: string;
  customerName: string;
  contactNumber: string;
  address: string;
  addressDetails?: {
    primaryLabel: string;
    primaryValue: string;
    secondaryLabel: string;
    secondaryValue: string;
    landmarkNote?: string;
  };
  problemDescription: string;
  status: BookingStatus;
  assignedTechnician: string | null;
  rejectedByTechnicians?: string[];
  technicianNotes?: string;
  customerRating?: number;
  customerReview?: string;
  reviewedAt?: string;
  createdAt: string;
  isDemoSample?: boolean;
}

export interface DemoTechnician {
  id: string;
  name: string;
  specialty: string;
  zoneCoverage: string;
  samplePhone: string;
  experienceYears: number;
  sampleJobsCompleted: number;
  sampleRating: number;
}

export interface DemoCustomerProfile {
  id: string;
  name: string;
  phone: string;
  cityArea: string;
  primaryProperty: PropertyType;
  isDemoSample: boolean;
}

export interface SupportRequest {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  isDemoSample?: boolean;
}

export type AccountStatus = 'active' | 'suspended';

export interface DemoUserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: DemoRole;
  status: AccountStatus;
  passwordHash: string;
  createdAt: string;
  isDemoSample?: boolean;
}

export interface AuthSession {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  role: DemoRole;
  provider: 'local-demo' | 'firebase' | 'supabase';
  issuedAt: string;
}

export interface DemoSession {
  role: DemoRole;
  displayName: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  roleAndLocation: string;
  propertyType: PropertyType;
  serviceUsed: string;
  quote: string;
  sampleRating: number;
}
