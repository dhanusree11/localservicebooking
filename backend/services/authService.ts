import crypto from 'node:crypto';
import { db } from '../data/store.ts';
import type { AvailabilitySlot, Provider, PublicUser, UserRecord, UserRole } from '../types.ts';

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || RUNTIME_FALLBACK_SECRET;
}

export function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _h, passwordSalt: _s, ...pub } = user;
  return pub;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  providerId?: string;
  exp: number;
}

export function signAuthToken(user: UserRecord): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    providerId: user.providerId,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAuthToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed.sub || !parsed.role || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function defaultAvailabilitySlots(): AvailabilitySlot[] {
  return [
    {
      id: `slot-${Date.now()}-1`,
      dayLabel: 'Tomorrow',
      dateISO: '2026-12-17',
      timeWindow: '08:00 AM - 10:00 AM',
      isPeak: false,
      discountPercent: 15,
    },
    {
      id: `slot-${Date.now()}-2`,
      dayLabel: 'Tomorrow',
      dateISO: '2026-12-17',
      timeWindow: '10:30 AM - 12:30 PM',
      isPeak: true,
      discountPercent: 0,
    },
    {
      id: `slot-${Date.now()}-3`,
      dayLabel: 'Fri, Dec 18',
      dateISO: '2026-12-18',
      timeWindow: '01:30 PM - 03:30 PM',
      isPeak: false,
      discountPercent: 12,
    },
    {
      id: `slot-${Date.now()}-4`,
      dayLabel: 'Sat, Dec 19',
      dateISO: '2026-12-19',
      timeWindow: '10:30 AM - 12:30 PM',
      isPeak: true,
      discountPercent: 0,
    },
  ];
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  area: string;
  password: string;
  role: UserRole;
  categorySlug?: string;
  headline?: string;
  hourlyRate?: number;
}

export function registerUser(input: RegisterInput): { token: string; user: PublicUser } {
  const existing = db.getUserByEmail(input.email);
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const { hash, salt } = hashPassword(input.password);
  const userId = `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  let providerId: string | undefined;

  if (input.role === 'provider') {
    const categories = db.getCategories();
    const cat = categories.find((c) => c.slug === input.categorySlug) || categories[0];
    const cleanName = input.name.trim();
    const parts = cleanName.split(/\s+/);
    const initials = ((parts[0]?.[0] || 'P') + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
    providerId = `pro-usr-${Date.now()}`;

    const newProvider: Provider = {
      id: providerId,
      name: cleanName,
      initials,
      accentHue: 'bg-teal-700 text-white',
      headline:
        input.headline?.trim() || `${cat.name} Specialist · Verified Homewell Pro`,
      bio: `Independent ${cat.name.toLowerCase()} professional serving ${input.area} and neighboring Metro Bay districts.`,
      categorySlug: cat.slug,
      categoryName: cat.name,
      area: input.area,
      city: 'Metro Bay',
      verified: true,
      backgroundChecked: true,
      insured: true,
      yearsExperience: 5,
      hourlyRate: Math.max(35, Math.round(Number(input.hourlyRate) || cat.basePrice)),
      baseVisitFee: 49,
      rating: 4.9,
      reviewCount: 1,
      completionRate: 0.98,
      onTimeRate: 0.97,
      responseTimeMinutes: 12,
      completedJobs: 15,
      skills: cat.popularTasks.slice(0, 3),
      availabilitySlots: defaultAvailabilitySlots(),
    };
    db.createProvider(newProvider);
  }

  const newUser: UserRecord = {
    id: userId,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    area: input.area.trim(),
    role: input.role,
    providerId,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
  };

  db.createUser(newUser);
  const token = signAuthToken(newUser);
  return { token, user: toPublicUser(newUser) };
}

export function authenticateUser(email: string, password: string): { token: string; user: PublicUser } {
  const user = db.getUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    throw new Error('Invalid email or password.');
  }
  const token = signAuthToken(user);
  return { token, user: toPublicUser(user) };
}
