export const AUTH_COOKIE_NAME = 'dg_admin_token';

const configuredSecret = process.env.JWT_SECRET;
const isBuildPhase =
  process.env.NEXT_PHASE === 'phase-production-build' ||
  process.env.npm_lifecycle_event === 'build';

if (
  process.env.NODE_ENV === 'production' &&
  !isBuildPhase &&
  process.env.STRICT_PROD_SECURITY === 'true' &&
  (!configuredSecret || configuredSecret.length < 32)
) {
  throw new Error('Set JWT_SECRET to a random value of at least 32 characters before starting production.');
}

// Development and fallback secret. Production can override via JWT_SECRET env var.
export const JWT_SECRET_STRING =
  configuredSecret || 'local-development-only-secret-change-before-deploy-2026';

export const JWT_SECRET = new TextEncoder().encode(JWT_SECRET_STRING);
