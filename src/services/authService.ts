import { STORAGE_KEYS } from '../data/sanadData';
import { AccountStatus, AuthSession, DemoRole, DemoUserAccount } from '../types/sanad';

/**
 * SANAD DEMO AUTHENTICATION ABSTRACTION
 *
 * Notice for hackathon evaluation & future production migration:
 * - This module provides a clean `AuthProvider` interface so real authentication
 *   (Firebase Auth or Supabase Auth + server-verified RBAC claims/RLS) can replace
 *   `LocalStorageDemoAuthProvider` without rewriting UI components.
 * - `LocalStorageDemoAuthProvider` is strictly for DEMO purposes only and must not
 *   be treated as production security.
 */

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: DemoRole;
}

export type AuthErrorCode =
  | 'INVALID_EMAIL'
  | 'INVALID_PASSWORD'
  | 'INVALID_NAME'
  | 'INVALID_PHONE'
  | 'PASSWORD_MISMATCH'
  | 'EMAIL_EXISTS'
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_SUSPENDED'
  | 'ADMIN_SIGNUP_BLOCKED';

export interface AuthActionResult {
  ok: boolean;
  session?: AuthSession;
  errorCode?: AuthErrorCode;
}

/**
 * Production Auth Migration Blueprint:
 * Implement this `AuthProvider` interface with:
 * - `FirebaseAuthProvider`: Firebase Authentication (`signInWithEmailAndPassword`,
 *   `createUserWithEmailAndPassword`) + Firestore `/users/{uid}` custom claims or rules
 *   enforcing `request.auth.token.role` on bookings, services, and support tickets.
 * - `SupabaseAuthProvider`: `supabase.auth.signInWithPassword` + PostgreSQL Row-Level
 *   Security (RLS) policies checking `auth.jwt() ->> 'role'`.
 */
export interface AuthProvider {
  readonly providerName: 'local-demo' | 'firebase' | 'supabase';
  readonly isDemoOnly: boolean;
  getSession(): AuthSession | null;
  login(credentials: LoginCredentials): Promise<AuthActionResult>;
  register(payload: RegisterPayload): Promise<AuthActionResult>;
  logout(): Promise<void>;
  listUsers(): DemoUserAccount[];
  updateUser(
    userId: string,
    patch: Partial<Pick<DemoUserAccount, 'role' | 'status' | 'fullName'>>,
    actorRole?: DemoRole
  ): DemoUserAccount[];
  resetDemoUsers(): DemoUserAccount[];
}

export const DEMO_SAMPLE_CREDENTIALS: Record<
  DemoRole,
  {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    samplePasscode: string;
  }
> = {
  customer: {
    id: 'user-demo-customer',
    fullName: 'Aarav Mehta',
    email: 'customer@sanad.demo',
    phone: '9876543210',
    samplePasscode: 'sanad123',
  },
  professional: {
    id: 'user-demo-pro',
    fullName: 'Rajesh Verma',
    email: 'pro@sanad.demo',
    phone: '9845011220',
    samplePasscode: 'sanad123',
  },
  admin: {
    id: 'user-demo-admin',
    fullName: 'Priya Nair',
    email: 'admin@sanad.demo',
    phone: '8041002299',
    samplePasscode: 'sanad123',
  },
};

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Computes a salted SHA-256 digest in browser Web Crypto so demo passwords
 * are never stored in plaintext inside localStorage.
 */
async function hashDemoSecret(secret: string, saltEmail: string): Promise<string> {
  const material = `sanad-demo::${saltEmail.trim().toLowerCase()}::${secret}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(material);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-WebCrypto test environments
  let hash = 2166136261;
  for (let i = 0; i < material.length; i += 1) {
    hash ^= material.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16)}`;
}

// Synchronous FNV-1a seed hash used only for synchronous initial seed construction,
// matched by checking both SHA-256 and sync hash or normalizing on first async login.
function syncSeedHash(secret: string, saltEmail: string): string {
  const material = `sanad-demo::${saltEmail.trim().toLowerCase()}::${secret}`;
  let hash = 2166136261;
  for (let i = 0; i < material.length; i += 1) {
    hash ^= material.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `demo_seed_${(hash >>> 0).toString(16)}`;
}

export function getInitialDemoUsers(): DemoUserAccount[] {
  const now = new Date().toISOString();
  return [
    {
      id: DEMO_SAMPLE_CREDENTIALS.customer.id,
      fullName: DEMO_SAMPLE_CREDENTIALS.customer.fullName,
      email: DEMO_SAMPLE_CREDENTIALS.customer.email,
      phone: DEMO_SAMPLE_CREDENTIALS.customer.phone,
      role: 'customer',
      status: 'active',
      passwordHash: syncSeedHash(
        DEMO_SAMPLE_CREDENTIALS.customer.samplePasscode,
        DEMO_SAMPLE_CREDENTIALS.customer.email
      ),
      createdAt: now,
      isDemoSample: true,
    },
    {
      id: DEMO_SAMPLE_CREDENTIALS.professional.id,
      fullName: DEMO_SAMPLE_CREDENTIALS.professional.fullName,
      email: DEMO_SAMPLE_CREDENTIALS.professional.email,
      phone: DEMO_SAMPLE_CREDENTIALS.professional.phone,
      role: 'professional',
      status: 'active',
      passwordHash: syncSeedHash(
        DEMO_SAMPLE_CREDENTIALS.professional.samplePasscode,
        DEMO_SAMPLE_CREDENTIALS.professional.email
      ),
      createdAt: now,
      isDemoSample: true,
    },
    {
      id: DEMO_SAMPLE_CREDENTIALS.admin.id,
      fullName: DEMO_SAMPLE_CREDENTIALS.admin.fullName,
      email: DEMO_SAMPLE_CREDENTIALS.admin.email,
      phone: DEMO_SAMPLE_CREDENTIALS.admin.phone,
      role: 'admin',
      status: 'active',
      passwordHash: syncSeedHash(
        DEMO_SAMPLE_CREDENTIALS.admin.samplePasscode,
        DEMO_SAMPLE_CREDENTIALS.admin.email
      ),
      createdAt: now,
      isDemoSample: true,
    },
  ];
}

class LocalStorageDemoAuthProvider implements AuthProvider {
  readonly providerName = 'local-demo' as const;
  readonly isDemoOnly = true;

  private readUsers(): DemoUserAccount[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.AUTH_USERS);
      if (!raw) {
        const seeded = getInitialDemoUsers();
        window.localStorage.setItem(STORAGE_KEYS.AUTH_USERS, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as DemoUserAccount[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const seeded = getInitialDemoUsers();
        window.localStorage.setItem(STORAGE_KEYS.AUTH_USERS, JSON.stringify(seeded));
        return seeded;
      }
      return parsed;
    } catch {
      return getInitialDemoUsers();
    }
  }

  private writeUsers(users: DemoUserAccount[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.AUTH_USERS, JSON.stringify(users));
    } catch {
      // Ignore storage quota issues
    }
  }

  private writeSession(session: AuthSession | null): void {
    try {
      if (session) {
        window.localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
      }
    } catch {
      // Ignore storage quota issues
    }
  }

  getSession(): AuthSession | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      // Re-verify account exists and is active
      const users = this.readUsers();
      const matched = users.find((u) => u.id === parsed.userId);
      if (!matched || matched.status === 'suspended') {
        this.writeSession(null);
        return null;
      }
      return {
        ...parsed,
        role: matched.role,
        fullName: matched.fullName,
        phone: matched.phone,
        email: matched.email,
      };
    } catch {
      return null;
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthActionResult> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (!isValidEmail(email)) {
      return { ok: false, errorCode: 'INVALID_EMAIL' };
    }
    if (!password || password.length < 1) {
      return { ok: false, errorCode: 'INVALID_PASSWORD' };
    }

    const users = this.readUsers();
    const user = users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return { ok: false, errorCode: 'INVALID_CREDENTIALS' };
    }

    const shaHash = await hashDemoSecret(password, email);
    const seedMatch = user.passwordHash === syncSeedHash(password, email);
    const shaMatch = user.passwordHash === shaHash;

    if (!shaMatch && !seedMatch) {
      return { ok: false, errorCode: 'INVALID_CREDENTIALS' };
    }

    // Upgrade seed hash to SHA-256 upon first login
    if (seedMatch && !shaMatch) {
      const updated = users.map((u) => (u.id === user.id ? { ...u, passwordHash: shaHash } : u));
      this.writeUsers(updated);
    }

    if (user.status === 'suspended') {
      return { ok: false, errorCode: 'ACCOUNT_SUSPENDED' };
    }

    const session: AuthSession = {
      userId: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      provider: this.providerName,
      issuedAt: new Date().toISOString(),
    };
    this.writeSession(session);
    return { ok: true, session };
  }

  async register(payload: RegisterPayload): Promise<AuthActionResult> {
    const fullName = payload.fullName.trim();
    const email = payload.email.trim().toLowerCase();
    const phone = normalizeIndianPhone(payload.phone);
    const { password, confirmPassword, role } = payload;

    if (role === 'admin') {
      return { ok: false, errorCode: 'ADMIN_SIGNUP_BLOCKED' };
    }
    if (fullName.length < 2) {
      return { ok: false, errorCode: 'INVALID_NAME' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, errorCode: 'INVALID_EMAIL' };
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return { ok: false, errorCode: 'INVALID_PHONE' };
    }
    if (password.length < 6) {
      return { ok: false, errorCode: 'INVALID_PASSWORD' };
    }
    if (password !== confirmPassword) {
      return { ok: false, errorCode: 'PASSWORD_MISMATCH' };
    }

    const users = this.readUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, errorCode: 'EMAIL_EXISTS' };
    }

    const passwordHash = await hashDemoSecret(password, email);
    const newUser: DemoUserAccount = {
      id: `user-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      fullName,
      email,
      phone,
      role,
      status: 'active',
      passwordHash,
      createdAt: new Date().toISOString(),
      isDemoSample: false,
    };

    const nextUsers = [newUser, ...users];
    this.writeUsers(nextUsers);

    const session: AuthSession = {
      userId: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      provider: this.providerName,
      issuedAt: new Date().toISOString(),
    };
    this.writeSession(session);
    return { ok: true, session };
  }

  async logout(): Promise<void> {
    this.writeSession(null);
  }

  listUsers(): DemoUserAccount[] {
    return this.readUsers();
  }

  updateUser(
    userId: string,
    patch: Partial<Pick<DemoUserAccount, 'role' | 'status' | 'fullName'>>,
    actorRole?: DemoRole
  ): DemoUserAccount[] {
    const users = this.readUsers();
    if (actorRole !== 'admin') {
      return users;
    }
    const nextUsers = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
    this.writeUsers(nextUsers);
    return nextUsers;
  }

  resetDemoUsers(): DemoUserAccount[] {
    const seeded = getInitialDemoUsers();
    this.writeUsers(seeded);
    return seeded;
  }
}

/**
 * Swap this implementation with a FirebaseAuthProvider or SupabaseAuthProvider
 * when connecting production authentication and server-enforced RBAC.
 */
export const authService: AuthProvider = new LocalStorageDemoAuthProvider();

export function getDemoAccountStatusLabel(status: AccountStatus): string {
  return status === 'active' ? 'Active' : 'Suspended';
}
