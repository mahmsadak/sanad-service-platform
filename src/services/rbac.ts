import { AuthSession, BookingRecord, DemoRole } from '../types/sanad';

export type Permission =
  | 'booking:create'
  | 'booking:view_own'
  | 'booking:cancel_own'
  | 'booking:review_own'
  | 'job:view_assigned'
  | 'job:accept_reject'
  | 'job:update_status'
  | 'admin:manage_users'
  | 'admin:manage_professionals'
  | 'admin:manage_services'
  | 'admin:manage_bookings'
  | 'admin:manage_support';

export const ROLE_PERMISSIONS: Record<DemoRole, Permission[]> = {
  customer: [
    'booking:create',
    'booking:view_own',
    'booking:cancel_own',
    'booking:review_own',
  ],
  professional: ['job:view_assigned', 'job:accept_reject', 'job:update_status'],
  admin: [
    'admin:manage_users',
    'admin:manage_professionals',
    'admin:manage_services',
    'admin:manage_bookings',
    'admin:manage_support',
  ],
};

export function hasPermission(role: DemoRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function canAccessDashboard(
  userRole: DemoRole | null | undefined,
  targetDashboard: DemoRole
): boolean {
  if (!userRole) return false;
  return userRole === targetDashboard;
}

export function isBookingOwnedByCustomer(
  user: Pick<AuthSession, 'userId' | 'email' | 'phone' | 'role'> | null | undefined,
  booking: BookingRecord
): boolean {
  if (!user || user.role !== 'customer') return false;
  if (booking.customerId && booking.customerId === user.userId) return true;
  if (booking.customerEmail && booking.customerEmail.toLowerCase() === user.email.toLowerCase()) {
    return true;
  }
  if (user.phone && booking.contactNumber === user.phone) return true;
  return false;
}

export function canCustomerCancelBooking(
  user: Pick<AuthSession, 'userId' | 'email' | 'phone' | 'role'> | null | undefined,
  booking: BookingRecord
): boolean {
  if (!hasPermission(user?.role, 'booking:cancel_own')) return false;
  if (!isBookingOwnedByCustomer(user, booking)) return false;
  return (
    booking.status === 'Requested' ||
    booking.status === 'Assigned' ||
    booking.status === 'Accepted'
  );
}

export function canCustomerReviewBooking(
  user: Pick<AuthSession, 'userId' | 'email' | 'phone' | 'role'> | null | undefined,
  booking: BookingRecord
): boolean {
  if (!hasPermission(user?.role, 'booking:review_own')) return false;
  if (!isBookingOwnedByCustomer(user, booking)) return false;
  return booking.status === 'Completed';
}

export function canProfessionalMutateBooking(
  user: Pick<AuthSession, 'fullName' | 'role'> | null | undefined,
  booking: BookingRecord
): boolean {
  if (!user || user.role !== 'professional') return false;
  if (!hasPermission(user.role, 'job:accept_reject') && !hasPermission(user.role, 'job:update_status')) {
    return false;
  }
  const techName = user.fullName.toLowerCase();
  const isUnassignedRequest = booking.status === 'Requested' && !booking.assignedTechnician;
  const isAssignedToPro = booking.assignedTechnician?.toLowerCase() === techName;
  return isUnassignedRequest || isAssignedToPro;
}

export function sanitizeProfessionalBookingPatch(
  patch: Partial<BookingRecord>
): Partial<BookingRecord> {
  const safe: Partial<BookingRecord> = {};
  if (patch.status !== undefined) safe.status = patch.status;
  if (patch.assignedTechnician !== undefined) safe.assignedTechnician = patch.assignedTechnician;
  if (patch.rejectedByTechnicians !== undefined) {
    safe.rejectedByTechnicians = patch.rejectedByTechnicians;
  }
  if (patch.technicianNotes !== undefined) safe.technicianNotes = patch.technicianNotes;
  return safe;
}

