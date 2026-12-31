import { AuditLog } from './types';
import { getMongoDb } from './mongo';

// Rate limiting state (In-memory cache + MongoDB persistence)
interface RateLimitRecord {
  attempts: number;
  lastAttempt: number;
  lockedUntil: number | null;
}

const loginAttempts = new Map<string, RateLimitRecord>();
const blockedLoginIps = new Set<string>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

let blockedIpsHydrated = false;

async function hydrateBlockedIpsFromMongo() {
  if (blockedIpsHydrated) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const docs = await mongoDb
      .collection('admin_blocked_ips')
      .find({}, { projection: { ip: 1 } })
      .limit(500)
      .toArray();
    for (const d of docs) {
      if (typeof d.ip === 'string' && d.ip.trim()) {
        blockedLoginIps.add(d.ip.trim());
      }
    }
    blockedIpsHydrated = true;
  } catch {
    // Fallback to in-memory set
  }
}

export function blockLoginIp(ip: string) {
  blockedLoginIps.add(ip);
}

export function unblockLoginIp(ip: string) {
  blockedLoginIps.delete(ip);
}

export function isLoginIpBlocked(ip: string) {
  return blockedLoginIps.has(ip);
}

export function getBlockedLoginIps() {
  return [...blockedLoginIps].sort();
}

export async function blockLoginIpPersistent(
  ip: string,
  blockedBy: string = 'admin@dhandagrow.com',
  reason: string = 'Blocked from Security & Audit Center'
): Promise<void> {
  const normalized = ip.trim();
  blockedLoginIps.add(normalized);
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      await mongoDb.collection('admin_blocked_ips').updateOne(
        { ip: normalized },
        {
          $set: {
            ip: normalized,
            blockedBy,
            reason,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      blockedIpsHydrated = true;
    }
  } catch (err) {
    console.error('Failed to persist blocked IP in MongoDB:', err);
  }
}

export async function unblockLoginIpPersistent(ip: string): Promise<void> {
  const normalized = ip.trim();
  blockedLoginIps.delete(normalized);
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      await mongoDb.collection('admin_blocked_ips').deleteOne({ ip: normalized });
    }
  } catch (err) {
    console.error('Failed to remove blocked IP in MongoDB:', err);
  }
}

export async function isLoginIpBlockedPersistent(ip: string): Promise<boolean> {
  const normalized = ip.trim();
  if (blockedLoginIps.has(normalized)) return true;
  await hydrateBlockedIpsFromMongo();
  if (blockedLoginIps.has(normalized)) return true;
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const hit = await mongoDb.collection('admin_blocked_ips').findOne({ ip: normalized });
      if (hit) {
        blockedLoginIps.add(normalized);
        return true;
      }
    }
  } catch {
    // ignore DB lookup error
  }
  return false;
}

export async function getBlockedLoginIpsPersistent(): Promise<string[]> {
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const docs = await mongoDb
        .collection('admin_blocked_ips')
        .find({}, { projection: { ip: 1 } })
        .limit(500)
        .toArray();
      const mongoSet = new Set<string>();
      for (const d of docs) {
        if (typeof d.ip === 'string' && d.ip.trim()) {
          const cleanIp = d.ip.trim();
          mongoSet.add(cleanIp);
          blockedLoginIps.add(cleanIp);
        }
      }
      blockedIpsHydrated = true;
      return [...new Set([...mongoSet, ...blockedLoginIps])].sort();
    }
  } catch {
    // fallback to in-memory set
  }
  return getBlockedLoginIps();
}

export function checkRateLimit(ipOrEmail: string): { allowed: boolean; remainingAttempts: number; retryAfterSeconds?: number } {
  const now = Date.now();
  const record = loginAttempts.get(ipOrEmail);

  if (!record) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  if (record.lockedUntil && now < record.lockedUntil) {
    const retryAfterSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return { allowed: false, remainingAttempts: 0, retryAfterSeconds };
  }

  if (record.lockedUntil && now >= record.lockedUntil) {
    loginAttempts.delete(ipOrEmail);
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  const remainingAttempts = Math.max(0, MAX_ATTEMPTS - record.attempts);
  return { allowed: remainingAttempts > 0, remainingAttempts };
}

export function recordFailedAttempt(ipOrEmail: string): { locked: boolean; lockedUntilMinutes?: number } {
  const now = Date.now();
  const record = loginAttempts.get(ipOrEmail) || { attempts: 0, lastAttempt: now, lockedUntil: null };

  record.attempts += 1;
  record.lastAttempt = now;

  if (record.attempts >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_DURATION_MS;
    loginAttempts.set(ipOrEmail, record);
    return { locked: true, lockedUntilMinutes: 15 };
  }

  loginAttempts.set(ipOrEmail, record);
  return { locked: false };
}

export function resetRateLimit(ipOrEmail: string) {
  loginAttempts.delete(ipOrEmail);
}

export async function checkRateLimitPersistent(
  ipOrEmail: string
): Promise<{ allowed: boolean; remainingAttempts: number; retryAfterSeconds?: number }> {
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const doc = await mongoDb.collection('admin_login_attempts').findOne({ key: ipOrEmail });
      if (doc) {
        const now = Date.now();
        const lockedUntil = doc.lockedUntil ? new Date(doc.lockedUntil).getTime() : null;
        if (lockedUntil && now < lockedUntil) {
          return {
            allowed: false,
            remainingAttempts: 0,
            retryAfterSeconds: Math.ceil((lockedUntil - now) / 1000),
          };
        }
        if (lockedUntil && now >= lockedUntil) {
          await mongoDb.collection('admin_login_attempts').deleteOne({ key: ipOrEmail });
          loginAttempts.delete(ipOrEmail);
          return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
        }
        const attempts = Number(doc.attempts || 0);
        const remainingAttempts = Math.max(0, MAX_ATTEMPTS - attempts);
        return { allowed: remainingAttempts > 0, remainingAttempts };
      }
    }
  } catch {
    // fallback to in-memory
  }
  return checkRateLimit(ipOrEmail);
}

export async function recordFailedAttemptPersistent(
  ipOrEmail: string
): Promise<{ locked: boolean; lockedUntilMinutes?: number }> {
  const memResult = recordFailedAttempt(ipOrEmail);
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const col = mongoDb.collection('admin_login_attempts');
      const existing = await col.findOne({ key: ipOrEmail });
      const attempts = Number(existing?.attempts || 0) + 1;
      const locked = attempts >= MAX_ATTEMPTS;
      const lockedUntil = locked ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null;
      await col.updateOne(
        { key: ipOrEmail },
        {
          $set: {
            key: ipOrEmail,
            attempts,
            lastAttempt: new Date(),
            lockedUntil,
          },
        },
        { upsert: true }
      );
      return locked ? { locked: true, lockedUntilMinutes: 15 } : { locked: false };
    }
  } catch {
    // fallback to in-memory result
  }
  return memResult;
}

export async function resetRateLimitPersistent(ipOrEmail: string): Promise<void> {
  resetRateLimit(ipOrEmail);
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      await mongoDb.collection('admin_login_attempts').deleteOne({ key: ipOrEmail });
    }
  } catch {
    // ignore cleanup error
  }
}

// In-memory runtime Audit Logs + MongoDB `admin_audit_logs` persistence
let auditLogsMemory: AuditLog[] = [];

export function getAuditLogs(): AuditLog[] {
  return [...auditLogsMemory].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

async function persistAuditEventToMongo(entry: AuditLog): Promise<void> {
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection('admin_audit_logs').insertOne({
      auditId: entry.id,
      timestamp: entry.timestamp,
      created_at: new Date(entry.timestamp),
      adminName: entry.adminName,
      adminEmail: entry.adminEmail,
      action: entry.action,
      category: entry.category,
      severity: entry.severity,
      ipAddress: entry.ipAddress,
      device: entry.device,
      details: entry.details || '',
      source: 'admin_panel',
    });
  } catch (err) {
    console.error('Failed to persist audit event to MongoDB:', err);
  }
}

export function logAuditEvent(
  adminName: string,
  adminEmail: string,
  action: string,
  category: AuditLog['category'],
  severity: AuditLog['severity'],
  ipAddress: string = '127.0.0.1',
  device: string = 'Browser',
  details?: string
): AuditLog {
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    adminName,
    adminEmail,
    action,
    category,
    severity,
    ipAddress,
    device,
    details
  };
  auditLogsMemory.unshift(newLog);
  if (auditLogsMemory.length > 500) {
    auditLogsMemory = auditLogsMemory.slice(0, 500);
  }
  void persistAuditEventToMongo(newLog);
  return newLog;
}

export async function logAuditEventPersistent(
  adminName: string,
  adminEmail: string,
  action: string,
  category: AuditLog['category'],
  severity: AuditLog['severity'],
  ipAddress: string = '127.0.0.1',
  device: string = 'Browser',
  details?: string
): Promise<AuditLog> {
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    adminName,
    adminEmail,
    action,
    category,
    severity,
    ipAddress,
    device,
    details,
  };
  auditLogsMemory.unshift(newLog);
  if (auditLogsMemory.length > 500) {
    auditLogsMemory = auditLogsMemory.slice(0, 500);
  }
  await persistAuditEventToMongo(newLog);
  return newLog;
}

export async function getPersistedAuditLogs(limit: number = 300): Promise<AuditLog[]> {
  const memoryLogs = getAuditLogs();
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return memoryLogs;
    const docs = await mongoDb
      .collection('admin_audit_logs')
      .find({})
      .sort({ _id: -1 })
      .limit(limit)
      .toArray();

    const mongoLogs: AuditLog[] = docs.map((d: any) => ({
      id: String(d.auditId || d._id),
      timestamp: d.timestamp
        ? String(d.timestamp)
        : d.created_at
        ? new Date(d.created_at).toISOString()
        : new Date().toISOString(),
      adminName: String(d.adminName || 'Admin'),
      adminEmail: String(d.adminEmail || 'admin@dhandagrow.com'),
      action: String(d.action || 'Admin Security Event'),
      category: (d.category || 'SECURITY') as AuditLog['category'],
      severity: (d.severity || 'INFO') as AuditLog['severity'],
      ipAddress: String(d.ipAddress || '127.0.0.1'),
      device: String(d.device || 'Admin Panel'),
      details: d.details ? String(d.details) : undefined,
    }));

    return [...memoryLogs, ...mongoLogs]
      .filter((ev, idx, arr) => arr.findIndex((x) => x.id === ev.id) === idx)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch {
    return memoryLogs;
  }
}

// Password Policy Checker
export function validatePasswordStrength(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Must contain at least one uppercase letter (A-Z).');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Must contain at least one lowercase letter (a-z).');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Must contain at least one number (0-9).');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Must contain at least one special character (!@#$%...).');
  }
  return { valid: errors.length === 0, errors };
}
