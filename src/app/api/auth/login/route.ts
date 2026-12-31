import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPassword, createAdminToken, AUTH_COOKIE_NAME } from '@/lib/auth';
import { authenticateAdminViaBackend } from '@/lib/adminAuth';
import {
  checkRateLimitPersistent,
  isLoginIpBlockedPersistent,
  recordFailedAttemptPersistent,
  resetRateLimitPersistent,
  logAuditEventPersistent,
} from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid login request' }, { status: 400 });
    }
    const { email, password, otpCode, rememberMe } = body;

    // Get client IP
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'Unknown Device';

    if (await isLoginIpBlockedPersistent(ip)) {
      await logAuditEventPersistent('Security Guard', 'security@dhandagrow.com', 'Blocked admin sign-in attempt', 'SECURITY', 'WARNING', ip, userAgent);
      return NextResponse.json({ error: 'Sign-in is blocked from this IP address.' }, { status: 403 });
    }

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const rateKey = `${ip}_${normalizedEmail}`;
    const rateCheck = await checkRateLimitPersistent(rateKey);

    if (!rateCheck.allowed) {
      await logAuditEventPersistent(
        'Security Guard',
        email,
        `Brute Force Block: Account locked temporarily`,
        'SECURITY',
        'CRITICAL',
        ip,
        userAgent,
        `Rate limit exceeded. Retry in ${rateCheck.retryAfterSeconds}s`
      );

      return NextResponse.json(
        {
          error: `Too many failed attempts. Security lock active. Please retry in ${Math.ceil((rateCheck.retryAfterSeconds || 60) / 60)} minutes.`,
          retryAfter: rateCheck.retryAfterSeconds,
          locked: true
        },
        { status: 429 }
      );
    }

    // Authenticate via SU_AI_Backend (/api/v1/auth/login) or MongoDB backend users collection
    const backendAuth = await authenticateAdminViaBackend(normalizedEmail, password);

    let admin: {
      id: string;
      name: string;
      email: string;
      role: string;
      avatar?: string;
      twoFactorEnabled: boolean;
      authSource: string;
    } | null = null;

    if (backendAuth.outcome === 'authenticated') {
      admin = {
        id: backendAuth.admin.id,
        name: backendAuth.admin.name,
        email: backendAuth.admin.email,
        role: backendAuth.admin.role,
        avatar: backendAuth.admin.avatar,
        twoFactorEnabled: backendAuth.admin.twoFactorEnabled,
        authSource: backendAuth.admin.source,
      };
    } else if (backendAuth.outcome === 'rejected' || backendAuth.outcome === 'forbidden') {
      const lockStatus = await recordFailedAttemptPersistent(rateKey);
      await logAuditEventPersistent(
        'Admin Portal',
        normalizedEmail,
        `Failed Backend Admin Login: ${backendAuth.error}`,
        'AUTH',
        backendAuth.outcome === 'forbidden' ? 'CRITICAL' : 'WARNING',
        ip,
        userAgent,
        `Remaining attempts: ${lockStatus.locked ? 0 : Math.max(0, rateCheck.remainingAttempts - 1)}`
      );

      return NextResponse.json(
        {
          error: backendAuth.error,
          remainingAttempts: lockStatus.locked ? 0 : Math.max(0, rateCheck.remainingAttempts - 1),
        },
        { status: backendAuth.status }
      );
    } else {
      // Fallback only when both SU_AI_Backend and MongoDB are unreachable
      const localAdmin = db.findAdminByEmail(normalizedEmail);

      if (!localAdmin) {
        const lockStatus = await recordFailedAttemptPersistent(rateKey);
        await logAuditEventPersistent(
          'Anonymous / Unknown',
          email,
          `Failed Login Attempt: Unknown email`,
          'AUTH',
          'WARNING',
          ip,
          userAgent,
          `Remaining attempts: ${lockStatus.locked ? 0 : rateCheck.remainingAttempts - 1}`
        );

        return NextResponse.json(
          {
            error: 'Invalid credentials or account does not exist',
            remainingAttempts: lockStatus.locked ? 0 : rateCheck.remainingAttempts - 1
          },
          { status: 401 }
        );
      }

      if (localAdmin.status === 'suspended') {
        await logAuditEventPersistent(
          localAdmin.name,
          localAdmin.email,
          `Suspended admin login attempt`,
          'AUTH',
          'CRITICAL',
          ip,
          userAgent,
          `Login blocked because admin status is suspended.`
        );

        return NextResponse.json(
          { error: 'This admin account has been suspended by the Super Admin.' },
          { status: 403 }
        );
      }

      const isPasswordValid = await verifyPassword(password, localAdmin.passwordHash);

      if (!isPasswordValid) {
        const lockStatus = await recordFailedAttemptPersistent(rateKey);
        await logAuditEventPersistent(
          localAdmin.name,
          localAdmin.email,
          `Failed Login Attempt: Bad password`,
          'AUTH',
          'WARNING',
          ip,
          userAgent,
          `Incorrect password entered. Remaining attempts: ${lockStatus.locked ? 0 : rateCheck.remainingAttempts - 1}`
        );

        return NextResponse.json(
          {
            error: 'Invalid password. Check credentials and retry.',
            remainingAttempts: lockStatus.locked ? 0 : rateCheck.remainingAttempts - 1
          },
          { status: 401 }
        );
      }

      admin = {
        id: localAdmin.id,
        name: localAdmin.name,
        email: localAdmin.email,
        role: localAdmin.role,
        avatar: localAdmin.avatar,
        twoFactorEnabled: localAdmin.twoFactorEnabled,
        authSource: 'local',
      };
    }

    // Reset rate limiter on valid password
    await resetRateLimitPersistent(rateKey);

    // Two-factor authentication check when enabled for this admin account
    if (admin.twoFactorEnabled) {
      const expectedOtp = process.env.ADMIN_2FA_CODE || (process.env.NODE_ENV === 'production' ? '' : '654321');
      if (expectedOtp && !otpCode) {
        return NextResponse.json(
          {
            success: false,
            requires2FA: true,
            message: 'Two-factor verification code required.',
          },
          { status: 200 }
        );
      }

      if (expectedOtp && otpCode) {
        const otpRateKey = `${rateKey}_2fa`;
        const otpRateCheck = await checkRateLimitPersistent(otpRateKey);
        if (!otpRateCheck.allowed) {
          return NextResponse.json(
            { error: 'Too many invalid verification codes. Try again later.', retryAfter: otpRateCheck.retryAfterSeconds },
            { status: 429 }
          );
        }

        if (String(otpCode).trim() !== expectedOtp) {
          const lockStatus = await recordFailedAttemptPersistent(otpRateKey);
          await logAuditEventPersistent(
            admin.name,
            admin.email,
            `Invalid 2FA OTP code entered`,
            'SECURITY',
            'WARNING',
            ip,
            userAgent,
            'A verification code did not match.'
          );

          return NextResponse.json(
            {
              error: 'Invalid verification code.',
              requires2FA: true,
              remainingAttempts: lockStatus.locked ? 0 : Math.max(0, otpRateCheck.remainingAttempts - 1),
            },
            { status: 401 }
          );
        }
        await resetRateLimitPersistent(otpRateKey);
      }
    }

    // Generate JWT Token
    const tokenLifetime = rememberMe ? '7d' : '24h';
    const token = await createAdminToken(
      {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      },
      tokenLifetime
    );

    // Log successful auth
    await logAuditEventPersistent(
      admin.name,
      admin.email,
      `Super Admin Login Successful`,
      'AUTH',
      'INFO',
      ip,
      userAgent,
      `Session established with ${tokenLifetime} validity.`
    );

    // Prepare response with httpOnly secure cookie
    const response = NextResponse.json({
      success: true,
      message: 'Login successful. Secure session initialized.',
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        avatar: admin.avatar,
        twoFactorEnabled: admin.twoFactorEnabled
      }
    });

    const maxAge = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: maxAge
    });

    return response;
  } catch (err: unknown) {
    console.error('Admin login failed:', err);
    return NextResponse.json(
      { error: 'Unable to sign in right now. Please try again.' },
      { status: 500 }
    );
  }
}
