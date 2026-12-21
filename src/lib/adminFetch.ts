const DEFAULT_TTL_MS = 5000;

const inFlight = new Map<string, Promise<unknown>>();
const shortCache = new Map<string, { expiresAt: number; data: unknown }>();

export function clearAdminFetchCache(prefix?: string) {
  if (!prefix) {
    inFlight.clear();
    shortCache.clear();
    return;
  }
  for (const key of inFlight.keys()) {
    if (key.startsWith(prefix)) inFlight.delete(key);
  }
  for (const key of shortCache.keys()) {
    if (key.startsWith(prefix)) shortCache.delete(key);
  }
}

/**
 * Deduplicates concurrent GET requests and caches JSON responses for a short TTL
 * to eliminate StrictMode double-mounts and layout/header/page duplicate calls.
 */
export async function cachedAdminFetch<T = unknown>(
  url: string,
  ttlMs: number = DEFAULT_TTL_MS
): Promise<T | null> {
  const now = Date.now();
  const cached = shortCache.get(url);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const existing = inFlight.get(url);
  if (existing) {
    return existing as Promise<T | null>;
  }

  const req = fetch(url, { cache: 'no-store' })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = await res.json();
      shortCache.set(url, { expiresAt: Date.now() + ttlMs, data });
      return data as T;
    })
    .catch(() => null)
    .finally(() => {
      inFlight.delete(url);
    });

  inFlight.set(url, req);
  return req;
}
