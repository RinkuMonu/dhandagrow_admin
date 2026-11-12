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

// In-memory Audit Logs with local storage persistence helper
let auditLogsMemory: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    adminName: 'Sanjay Sharma',
    adminEmail: 'admin@dhandagrow.com',
    action: 'Successful Super Admin Login',
    category: 'AUTH',
    severity: 'INFO',
    ipAddress: '103.21.124.90',
    device: 'Chrome / Windows 11',
    details: 'Authenticated via 2FA session verification'
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    adminName: 'System Security Engine',
    adminEmail: 'security@dhandagrow.com',
    action: 'Rate limit triggered for suspicious IP',
    category: 'SECURITY',
    severity: 'WARNING',
    ipAddress: '185.220.101.5',
    device: 'Python-Requests/2.28',
    details: '5 failed login attempts on /api/auth/login. IP temporarily blocked for 15 minutes.'
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    adminName: 'Sanjay Sharma',
    adminEmail: 'admin@dhandagrow.com',
    action: 'Subscription Plan Updated (Business ₹249)',
    category: 'BILLING',
    severity: 'INFO',
    ipAddress: '103.21.124.90',
    device: 'Chrome / Windows 11',
    details: 'Added custom AI fine-tuning quota to Business Tier'
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    adminName: 'Priya Patel',
    adminEmail: 'priya@dhandagrow.com',
    action: 'User Account Suspended',
    category: 'USER_MANAGEMENT',
    severity: 'WARNING',
    ipAddress: '122.161.49.20',
    device: 'Safari / macOS',
    details: 'Spam WhatsApp bulk broadcast detected on user id usr-782'
  }
];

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

