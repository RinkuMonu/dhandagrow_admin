import { AuditLog } from './types';

// Rate limiting state (In-memory storage)
interface RateLimitRecord {
  attempts: number;
  lastAttempt: number;
  lockedUntil: number | null;
}

const loginAttempts = new Map<string, RateLimitRecord>();
const blockedLoginIps = new Set<string>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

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

  // Reset if lock has expired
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

// In-memory runtime Audit Logs (live events + backed by MongoDB via SU_AI_Backend)
let auditLogsMemory: AuditLog[] = [];

export function getAuditLogs(): AuditLog[] {
  return [...auditLogsMemory].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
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
  return newLog;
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

