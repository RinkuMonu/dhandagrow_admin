import { ObjectId } from 'mongodb';
import { TokenPayload, verifyPassword } from './auth';
import { db } from './db';
import { getMongoDb } from './mongo';
import { SU_AI_BACKEND_URL } from './suAiBackend';
import { AdminRole } from './types';

const DEFAULT_ADMIN_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

const ADMIN_ROLES = new Set(['admin', 'super_admin', 'superadmin', 'administrator']);

export interface AuthenticatedAdminRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar: string;
  twoFactorEnabled: boolean;
  status: 'active' | 'suspended';
  createdAt?: string;
  lastLogin?: string;
  passwordHash?: string;
  source: 'su_ai_backend' | 'mongodb' | 'local';
}

export type BackendLoginResult =
  | { outcome: 'authenticated'; admin: AuthenticatedAdminRecord }
  | { outcome: 'rejected'; error: string; status: number }
  | { outcome: 'forbidden'; error: string; status: number }
  | { outcome: 'unavailable' };

function isAdminUser(user: any): boolean {
  const role = String(user?.role || '').trim().toLowerCase();
  const accountType = String(user?.accountType || '').trim().toLowerCase();
  return ADMIN_ROLES.has(role) || accountType === 'admin';
}

function mapAdminRole(rawRole?: string): AdminRole {
  const upper = String(rawRole || '').trim().toUpperCase();
  if (upper === 'MARKETING_MANAGER') return 'MARKETING_MANAGER';
  if (upper === 'SUPPORT_AGENT') return 'SUPPORT_AGENT';
  if (upper === 'ADMIN') return 'ADMIN';
  return 'SUPER_ADMIN';
}

/**
 * Authenticates an admin directly against SU_AI_Backend (/api/v1/auth/login),
 * falling back to direct bcrypt verification against MongoDB `users` if FastAPI is unreachable.
 */
export async function authenticateAdminViaBackend(
  email: string,
  password: string
): Promise<BackendLoginResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const localAdmin = db.findAdminByEmail(normalizedEmail);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`${SU_AI_BACKEND_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, password }),
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timeout);

    const payload = await res.json().catch(() => null);

    if (res.ok && payload?.user) {
      if (!isAdminUser(payload.user)) {
        return {
          outcome: 'forbidden',
          error: 'Admin privileges are required to sign in here.',
          status: 403,
        };
      }
      let dbTwoFactorEnabled: boolean | undefined;
      try {
        const mongoDb = await getMongoDb();
        if (mongoDb) {
          const userDoc = await mongoDb.collection('users').findOne(
            { email: normalizedEmail },
            { projection: { twoFactorEnabled: 1 } }
          );
          if (userDoc && typeof userDoc.twoFactorEnabled === 'boolean') {
            dbTwoFactorEnabled = userDoc.twoFactorEnabled;
          }
        }
      } catch {
        // fallback to payload / local admin
      }
      return {
        outcome: 'authenticated',
        admin: {
          id: String(payload.user.id || localAdmin?.id || 'adm-001'),
          name:
            payload.user.fullName ||
            payload.user.name ||
            localAdmin?.name ||
            'Super Admin (DhandaGrow)',
          email: String(payload.user.email || normalizedEmail).toLowerCase(),
          role: 'SUPER_ADMIN',
          avatar: localAdmin?.avatar || DEFAULT_ADMIN_AVATAR,
          twoFactorEnabled: Boolean(
            dbTwoFactorEnabled ?? payload.user.twoFactorEnabled ?? localAdmin?.twoFactorEnabled
          ),
          status: 'active',
          source: 'su_ai_backend',
        },
      };
    }

    if (res.status >= 400 && res.status < 500) {
      return {
        outcome: 'rejected',
        error:
          payload?.detail ||
          payload?.message ||
          payload?.error ||
          'Invalid email or password.',
        status: res.status === 403 ? 403 : 401,
      };
    }
  } catch {
    // FastAPI unreachable -> verify directly against MongoDB backend `users` collection
  }

  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const userDoc = await mongoDb.collection('users').findOne({ email: normalizedEmail });
      if (userDoc) {
        if (userDoc.status === 'suspended' || userDoc.is_active === false) {
          return {
            outcome: 'forbidden',
            error: 'This admin account has been suspended.',
            status: 403,
          };
        }
        if (!isAdminUser(userDoc)) {
          return {
            outcome: 'forbidden',
            error: 'Admin privileges are required to sign in here.',
            status: 403,
          };
        }
        const hashed = typeof userDoc.hashed_password === 'string' ? userDoc.hashed_password : '';
        if (!hashed || !(await verifyPassword(password, hashed))) {
          return {
            outcome: 'rejected',
            error: 'Invalid password. Check credentials and retry.',
            status: 401,
          };
        }
        return {
          outcome: 'authenticated',
          admin: {
            id: String(userDoc._id),
            name:
              userDoc.fullName ||
              userDoc.name ||
              localAdmin?.name ||
              'Super Admin (DhandaGrow)',
            email: String(userDoc.email || normalizedEmail).toLowerCase(),
            role: 'SUPER_ADMIN',
            avatar: userDoc.profileImageUrl || userDoc.image || localAdmin?.avatar || DEFAULT_ADMIN_AVATAR,
            twoFactorEnabled: Boolean(
              typeof userDoc.twoFactorEnabled === 'boolean'
                ? userDoc.twoFactorEnabled
                : localAdmin?.twoFactorEnabled
            ),
            status: 'active',
            source: 'mongodb',
          },
        };
      }
    }
  } catch (err) {
    console.error('MongoDB backend admin auth lookup error:', err);
  }

  return { outcome: 'unavailable' };
}

/**
 * Resolves the authenticated admin across MongoDB `users` and local admin seed records.
 */
export async function resolveAuthenticatedAdmin(
  payload: TokenPayload
): Promise<AuthenticatedAdminRecord | null> {
  const localById = payload.id ? db.findAdminById(payload.id) : undefined;
  const localByEmail = payload.email ? db.findAdminByEmail(payload.email) : undefined;
  const localAdmin = localById || localByEmail;

  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const orFilters: Record<string, unknown>[] = [];
      if (payload.id && ObjectId.isValid(payload.id)) {
        orFilters.push({ _id: new ObjectId(payload.id) });
      }
      if (payload.email) {
        orFilters.push({ email: payload.email.trim().toLowerCase() });
      }
      if (orFilters.length > 0) {
        const userDoc = await mongoDb.collection('users').findOne({ $or: orFilters });
        if (userDoc && isAdminUser(userDoc)) {
          return {
            id: String(userDoc._id),
            name:
              userDoc.fullName ||
              userDoc.name ||
              localAdmin?.name ||
              payload.name ||
              'Super Admin (DhandaGrow)',
            email: String(userDoc.email || payload.email).toLowerCase(),
            role: localAdmin?.role || mapAdminRole(payload.role),
            avatar: userDoc.profileImageUrl || userDoc.image || localAdmin?.avatar || DEFAULT_ADMIN_AVATAR,
            twoFactorEnabled: Boolean(
              typeof userDoc.twoFactorEnabled === 'boolean'
                ? userDoc.twoFactorEnabled
                : localAdmin?.twoFactorEnabled
            ),
            status: userDoc.status === 'suspended' || userDoc.is_active === false ? 'suspended' : 'active',
            createdAt: userDoc.created_at
              ? new Date(userDoc.created_at).toISOString()
              : localAdmin?.createdAt,
            lastLogin: localAdmin?.lastLogin || new Date().toISOString(),
            passwordHash: typeof userDoc.hashed_password === 'string' ? userDoc.hashed_password : undefined,
            source: 'mongodb',
          };
        }
      }
    }
  } catch {
    // Fallback to local admin record if MongoDB is temporarily unavailable
  }

  if (localAdmin) {
    return {
      id: localAdmin.id,
      name: localAdmin.name,
      email: localAdmin.email,
      role: localAdmin.role,
      avatar: localAdmin.avatar || DEFAULT_ADMIN_AVATAR,
      twoFactorEnabled: localAdmin.twoFactorEnabled,
      status: localAdmin.status,
      createdAt: localAdmin.createdAt,
      lastLogin: localAdmin.lastLogin,
      passwordHash: localAdmin.passwordHash,
      source: 'local',
    };
  }

  return null;
}

export async function updateAdminPasswordEverywhere(
  admin: AuthenticatedAdminRecord,
  newHash: string
): Promise<void> {
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const filter = ObjectId.isValid(admin.id)
        ? { _id: new ObjectId(admin.id) }
        : { email: admin.email.trim().toLowerCase() };
      await mongoDb.collection('users').updateOne(filter, {
        $set: {
          hashed_password: newHash,
          updated_at: new Date(),
        },
      });
    }
  } catch (err) {
    console.error('Failed to update backend admin password in MongoDB:', err);
  }

  const localAdmin = db.findAdminById(admin.id) || db.findAdminByEmail(admin.email);
  if (localAdmin) {
    db.updateAdminPassword(localAdmin.id, newHash);
  }
}

export async function updateAdmin2FAEverywhere(
  admin: AuthenticatedAdminRecord,
  enabled: boolean
): Promise<void> {
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const filter = ObjectId.isValid(admin.id)
        ? { _id: new ObjectId(admin.id) }
        : { email: admin.email.trim().toLowerCase() };
      await mongoDb.collection('users').updateOne(filter, {
        $set: {
          twoFactorEnabled: Boolean(enabled),
          updated_at: new Date(),
        },
      });
    }
  } catch (err) {
    console.error('Failed to update admin 2FA in MongoDB:', err);
  }

  const localAdmin = db.findAdminById(admin.id) || db.findAdminByEmail(admin.email);
  if (localAdmin) {
    db.updateAdmin2FA(localAdmin.id, Boolean(enabled));
  }
}

export async function listAdminsForSecurityOverview(): Promise<
  {
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    twoFactorEnabled: boolean;
    status: 'active' | 'suspended';
  }[]
> {
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const docs = await mongoDb
        .collection('users')
        .find(
          { role: { $in: ['admin', 'super_admin', 'superadmin', 'administrator'] } },
          { projection: { name: 1, fullName: 1, email: 1, role: 1, twoFactorEnabled: 1, status: 1, is_active: 1 } }
        )
        .limit(100)
        .toArray();

      if (docs.length > 0) {
        return docs.map((u: any) => ({
          id: String(u._id),
          name: String(u.fullName || u.name || u.email || 'Admin'),
          email: String(u.email || '').toLowerCase(),
          role: mapAdminRole(u.role),
          twoFactorEnabled: Boolean(u.twoFactorEnabled),
          status: u.status === 'suspended' || u.is_active === false ? 'suspended' : 'active',
        }));
      }
    }
  } catch {
    // Fallback to local seed admins
  }

  return db.getAllAdmins().map((a) => ({
    id: a.id,
    name: a.name,
    email: a.email,
    role: a.role,
    twoFactorEnabled: a.twoFactorEnabled,
    status: a.status,
  }));
}
