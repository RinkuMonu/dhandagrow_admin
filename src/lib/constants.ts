export const AUTH_COOKIE_NAME = 'dg_admin_token';

const configuredSecret = process.env.JWT_SECRET;
if (process.env.NODE_ENV === 'production' && (!configuredSecret || configuredSecret.length < 32)) {
  throw new Error('Set JWT_SECRET to a random value of at least 32 characters before starting production.');
}

// Development only. Production refuses to start without an externally configured key.
export const JWT_SECRET_STRING =
  configuredSecret || 'local-development-only-secret-change-before-deploy-2026';

export const JWT_SECRET = new TextEncoder().encode(JWT_SECRET_STRING);
