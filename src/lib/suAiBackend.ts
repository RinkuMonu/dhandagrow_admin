/**
 * DhandaGrow Admin Suite - SU AI Backend Integration Client
 * Connects directly to the live SU_AI_Backend FastAPI service running on port 8000.
 */

import { SignJWT } from 'jose';
import { getMongoDb } from './mongo';

export interface BackendHealth {
  connected: boolean;
  url: string;
  latencyMs: number;
  version?: string;
  title?: string;
  totalEndpoints?: number;
  timestamp: string;
  error?: string;
}

export interface BackendAiConfig {
  provider: string;
  text_model: string;
  image_model: string;
  reasoning_model: string;
  models: Record<string, string>;
}

export interface BackendAiTestResult {
  success: boolean;
  provider: string;
  model: string;
  status: string;
  latency_ms: number;
  response?: string;
  error?: string;
}

export const SU_AI_BACKEND_URL =
  process.env.SU_AI_BACKEND_URL ||
  process.env.INTERNAL_BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://127.0.0.1:8000';

const SU_AI_JWT_SECRET =
  process.env.SU_AI_JWT_SECRET || 'your_super_secret_access_key';

let cachedAdminBackendId: string | null = null;
let cachedBackendToken: { token: string; expiresAt: number } | null = null;
const TOKEN_CACHE_TTL_MS = 15 * 60 * 1000;

let cachedHealth: { value: BackendHealth; expiresAt: number } | null = null;
let inflightHealth: Promise<BackendHealth> | null = null;
const HEALTH_CACHE_TTL_MS = 15_000;

const GET_CACHE_TTL_MS = 4_000;
const getResponseCache = new Map<
  string,
  { res: { data: any; error: string | null; status: number }; expiresAt: number }
>();
const inflightGets = new Map<
  string,
  Promise<{ data: any; error: string | null; status: number }>
>();

async function resolveAdminBackendId(): Promise<string> {
  if (process.env.SU_AI_ADMIN_ID) return process.env.SU_AI_ADMIN_ID;
  if (cachedAdminBackendId) return cachedAdminBackendId;

  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const adminDoc = await mongoDb
        .collection('users')
        .findOne(
          { role: { $in: ['admin', 'super_admin', 'administrator'] } },
          { projection: { _id: 1 } }
        );
      if (adminDoc?._id) {
        cachedAdminBackendId = String(adminDoc._id);
        return cachedAdminBackendId;
      }
    }
  } catch {
    // Fallback to default id
  }
  cachedAdminBackendId = '6afc2246d7fbb9a519beb1b2';
  return cachedAdminBackendId;
}

/**
 * Generate a signed system-level Admin JWT token for SU_AI_Backend API calls
 */
export async function generateAdminBackendToken(
  adminId?: string
): Promise<string> {
  if (!adminId && cachedBackendToken && Date.now() < cachedBackendToken.expiresAt) {
    return cachedBackendToken.token;
  }
  const resolvedId = adminId || (await resolveAdminBackendId());
  const secretKey = new TextEncoder().encode(SU_AI_JWT_SECRET);
  const token = await new SignJWT({
    sub: resolvedId,
    system_admin: true
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secretKey);

  if (!adminId) {
    cachedBackendToken = { token, expiresAt: Date.now() + TOKEN_CACHE_TTL_MS };
  }
  return token;
}

/**
 * Ping SU_AI_Backend lightweight /health endpoint with 15s memory cache
 */
export async function checkBackendHealth(): Promise<BackendHealth> {
  if (cachedHealth && Date.now() < cachedHealth.expiresAt) {
    return cachedHealth.value;
  }
  if (inflightHealth) {
    return inflightHealth;
  }

  inflightHealth = (async () => {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${SU_AI_BACKEND_URL}/health`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const failed: BackendHealth = {
          connected: false,
          url: SU_AI_BACKEND_URL,
          latencyMs: Date.now() - start,
          timestamp: new Date().toISOString(),
          error: `HTTP ${res.status}: ${res.statusText}`
        };
        cachedHealth = { value: failed, expiresAt: Date.now() + 5000 };
        return failed;
      }

      const data = await res.json().catch(() => ({}));
      const okHealth: BackendHealth = {
        connected: true,
        url: SU_AI_BACKEND_URL,
        latencyMs: Date.now() - start,
        version: data?.version || '1.0.0',
        title: data?.service || 'Dhanda Grow API',
        timestamp: new Date().toISOString()
      };
      cachedHealth = { value: okHealth, expiresAt: Date.now() + HEALTH_CACHE_TTL_MS };
      return okHealth;
    } catch (err: any) {
      const errHealth: BackendHealth = {
        connected: false,
        url: SU_AI_BACKEND_URL,
        latencyMs: Date.now() - start,
        timestamp: new Date().toISOString(),
        error: err?.message || 'Connection refused or timeout'
      };
      cachedHealth = { value: errHealth, expiresAt: Date.now() + 5000 };
      return errHealth;
    } finally {
      inflightHealth = null;
    }
  })();

  return inflightHealth;
}

/**
 * Safe fetch wrapper with authorization, GET deduplication, and 4s micro-cache
 */
export async function fetchFromBackend<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null; status: number }> {
  const method = (options.method || 'GET').toUpperCase();
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const isCacheableGet = method === 'GET' && !options.body;

  if (!isCacheableGet) {
    getResponseCache.clear();
  } else {
    const hit = getResponseCache.get(normalizedEndpoint);
    if (hit && Date.now() < hit.expiresAt) {
      return hit.res;
    }
    const inflight = inflightGets.get(normalizedEndpoint);
    if (inflight) {
      return inflight;
    }
  }

  const runFetch = async (): Promise<{ data: T | null; error: string | null; status: number }> => {
    try {
      const token = await generateAdminBackendToken();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const url = `${SU_AI_BACKEND_URL}${normalizedEndpoint}`;

      const headers = new Headers(options.headers || {});
      headers.set('Authorization', `Bearer ${token}`);
      if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
      }

      const res = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
        cache: 'no-store'
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        return { data: null, error: errText || `HTTP ${res.status}`, status: res.status };
      }

      const data = await res.json();
      const result = { data, error: null, status: res.status };
      if (isCacheableGet && data !== null) {
        getResponseCache.set(normalizedEndpoint, {
          res: result,
          expiresAt: Date.now() + GET_CACHE_TTL_MS,
        });
      }
      return result;
    } catch (err: any) {
      return { data: null, error: err?.message || 'Network error', status: 500 };
    } finally {
      if (isCacheableGet) {
        inflightGets.delete(normalizedEndpoint);
      }
    }
  };

  const promise = runFetch();
  if (isCacheableGet) {
    inflightGets.set(normalizedEndpoint, promise);
  }
  return promise;
}

/**
 * Fetch centralized AI Configuration from SU_AI_Backend
 */
export async function getBackendAiConfig(): Promise<BackendAiConfig | null> {
  const { data } = await fetchFromBackend<BackendAiConfig>('/api/v1/admin/ai-config');
  return data;
}

/**
 * Test AI Connectivity through SU_AI_Backend
 */
export async function testBackendAiConnectivity(): Promise<BackendAiTestResult | null> {
  const { data } = await fetchFromBackend<BackendAiTestResult>('/api/v1/admin/ai-test', {
    method: 'POST'
  });
  return data;
}

/**
 * Fetch all registered users from SU_AI_Backend
 */
export async function getBackendUsers(): Promise<any[] | null> {
  const { data } = await fetchFromBackend<any[]>('/api/v1/admin/users');
  return data;
}

/**
 * Fetch all registered businesses from SU_AI_Backend
 */
export async function getBackendBusinesses(): Promise<any[] | null> {
  const { data } = await fetchFromBackend<any[]>('/api/v1/admin/businesses');
  return data;
}

/**
 * Fetch dashboard overview metrics from SU_AI_Backend
 */
export async function getBackendOverview(): Promise<any | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/admin/dashboard/overview');
  return data;
}

/**
 * Fetch single enriched user detail from SU_AI_Backend
 */
export async function getBackendUserDetail(id: string): Promise<any | null> {
  const { data } = await fetchFromBackend<any>(`/api/v1/admin/users/${id}`);
  return data;
}

/**
 * Fetch real AI analytics from SU_AI_Backend
 */
export async function getBackendAiAnalytics(): Promise<any | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/admin/ai-analytics');
  return data;
}

/**
 * Fetch real billing overview & transactions from SU_AI_Backend
 */
export async function getBackendBillingOverview(): Promise<any | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/admin/billing/overview');
  return data;
}

/**
 * Fetch real security & session telemetry from SU_AI_Backend
 */
export async function getBackendSecurityOverview(): Promise<any | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/admin/security/overview');
  return data;
}

/**
 * Record an admin audit log in MongoDB via SU_AI_Backend
 */
export async function recordBackendSecurityAudit(payload: Record<string, any>): Promise<any | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/admin/security/audit', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return data;
}

/**
 * Fetch leads from SU_AI_Backend
 */
export async function getBackendLeads(): Promise<any[] | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/leads?limit=100');
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  return null;
}

/**
 * Fetch campaigns from SU_AI_Backend
 */
export async function getBackendCampaigns(): Promise<any[] | null> {
  const { data } = await fetchFromBackend<any[]>('/api/v1/campaigns');
  return data;
}

/**
 * Fetch transactions from SU_AI_Backend
 */
export async function getBackendTransactions(): Promise<any[] | null> {
  const { data } = await fetchFromBackend<any[]>('/api/v1/transactions');
  return data;
}

/**
 * Fetch all admin blogs from SU_AI_Backend
 */
export async function getBackendAdminBlogs(params?: {
  status?: string;
  category?: string;
  search?: string;
}): Promise<{ posts: any[]; stats: any } | null> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.category) query.set('category', params.category);
  if (params?.search) query.set('search', params.search);

  const qs = query.toString() ? `?${query.toString()}` : '';
  const { data } = await fetchFromBackend<{ posts: any[]; stats: any }>(
    `/api/v1/blogs/admin/all${qs}`
  );
  return data;
}

/**
 * Fetch single blog post by ID
 */
export async function getBackendBlogById(id: string): Promise<any | null> {
  const { data } = await fetchFromBackend<any>(`/api/v1/blogs/admin/${id}`);
  return data;
}

/**
 * Create a new blog post via SU_AI_Backend
 */
export async function createBackendBlog(blogData: any): Promise<any | null> {
  const { data } = await fetchFromBackend<any>('/api/v1/blogs/admin', {
    method: 'POST',
    body: JSON.stringify(blogData)
  });
  return data;
}

/**
 * Update an existing blog post via SU_AI_Backend
 */
export async function updateBackendBlog(id: string, blogData: any): Promise<any | null> {
  const { data } = await fetchFromBackend<any>(`/api/v1/blogs/admin/${id}`, {
    method: 'PUT',
    body: JSON.stringify(blogData)
  });
  return data;
}

/**
 * Toggle blog published status
 */
export async function toggleBackendBlogStatus(id: string): Promise<any | null> {
  const { data } = await fetchFromBackend<any>(`/api/v1/blogs/admin/${id}/toggle-status`, {
    method: 'PATCH'
  });
  return data;
}

/**
 * Delete a blog post via SU_AI_Backend
 */
export async function deleteBackendBlog(id: string): Promise<boolean> {
  const { error, status } = await fetchFromBackend(`/api/v1/blogs/admin/${id}`, {
    method: 'DELETE'
  });
  return !error && (status === 200 || status === 204);
}