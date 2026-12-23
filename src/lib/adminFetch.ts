const DEFAULT_TTL_MS = 30000;
const SNAPSHOT_PREFIX = 'dg_admin_cache:';

const inFlight = new Map<string, Promise<unknown>>();
const shortCache = new Map<string, { expiresAt: number; updatedAt: number; data: unknown }>();

function writeSessionSnapshot(url: string, data: unknown, updatedAt: number) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      `${SNAPSHOT_PREFIX}${url}`,
      JSON.stringify({ updatedAt, data })
    );
  } catch {
    // Ignore quota or private-browsing storage errors
  }
}

function readSessionSnapshot<T>(url: string, maxAgeMs: number): { data: T; updatedAt: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(`${SNAPSHOT_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { updatedAt?: number; data?: T };
    if (!parsed || typeof parsed.updatedAt !== 'number' || parsed.data === undefined) {
      return null;
    }
    if (Date.now() - parsed.updatedAt > maxAgeMs) {
      return null;
    }
    return { data: parsed.data, updatedAt: parsed.updatedAt };
  } catch {
    return null;
  }
}

export function clearAdminFetchCache(prefix?: string) {
  if (!prefix) {
    inFlight.clear();
    shortCache.clear();
    if (typeof window !== 'undefined') {
      try {
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const k = sessionStorage.key(i);
          if (k && k.startsWith(SNAPSHOT_PREFIX)) sessionStorage.removeItem(k);
        }
      } catch {
        // Ignore storage errors
      }
    }
    return;
  }
  for (const key of inFlight.keys()) {
    if (key.startsWith(prefix)) inFlight.delete(key);
  }
  for (const key of shortCache.keys()) {
    if (key.startsWith(prefix)) shortCache.delete(key);
  }
  if (typeof window !== 'undefined') {
    try {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith(`${SNAPSHOT_PREFIX}${prefix}`)) sessionStorage.removeItem(k);
      }
    } catch {
      // Ignore storage errors
    }
  }
}

/**
 * Synchronously peeks the latest in-memory or sessionStorage snapshot for instant UI render.
 */
export function peekAdminSnapshot<T = unknown>(
  url: string,
  maxAgeMs: number = 5 * 60 * 1000
): T | null {
  const mem = shortCache.get(url);
  if (mem && Date.now() - mem.updatedAt <= maxAgeMs) {
    return mem.data as T;
  }
  const stored = readSessionSnapshot<T>(url, maxAgeMs);
  if (stored) {
    shortCache.set(url, {
      expiresAt: stored.updatedAt + DEFAULT_TTL_MS,
      updatedAt: stored.updatedAt,
      data: stored.data,
    });
    return stored.data;
  }
  return null;
}

/**
 * Deduplicates concurrent GET requests and caches JSON responses for a short TTL
 * to eliminate StrictMode double-mounts and layout/header/page duplicate calls.
 */
export async function cachedAdminFetch<T = unknown>(
  url: string,
  ttlMs: number = DEFAULT_TTL_MS,
  options?: { forceRefresh?: boolean; persistSnapshot?: boolean }
): Promise<T | null> {
  const now = Date.now();
  const forceRefresh = Boolean(options?.forceRefresh);
  const persistSnapshot = options?.persistSnapshot ?? true;

  if (!forceRefresh) {
    const cached = shortCache.get(url);
    if (cached && cached.expiresAt > now) {
      return cached.data as T;
    }

    const existing = inFlight.get(url);
    if (existing) {
      return existing as Promise<T | null>;
    }
  }

  const fetchUrl =
    forceRefresh && !url.includes('refresh=')
      ? `${url}${url.includes('?') ? '&' : '?'}refresh=1`
      : url;

  const req = fetch(fetchUrl, { cache: 'no-store' })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = await res.json();
      const updatedAt = Date.now();
      shortCache.set(url, { expiresAt: updatedAt + ttlMs, updatedAt, data });
      if (persistSnapshot) {
        writeSessionSnapshot(url, data, updatedAt);
      }
      return data as T;
    })
    .catch(() => null)
    .finally(() => {
      inFlight.delete(url);
    });

  inFlight.set(url, req);
  return req;
}

/**
 * Quietly prefetches the next page into shortCache in the background so page switches feel instant.
 */
export function prefetchAdminFetch(url: string, ttlMs: number = DEFAULT_TTL_MS): void {
  const now = Date.now();
  const cached = shortCache.get(url);
  if (cached && cached.expiresAt > now) return;
  if (inFlight.has(url)) return;
  void cachedAdminFetch(url, ttlMs);
}

/**
 * Debounced hover-prefetch controller shared across UI links/tabs.
 */
export function createHoverPrefetch(delayMs: number = 120) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
  const schedule = (fn: () => void) => {
    cancel();
    timer = setTimeout(() => {
      timer = null;
      fn();
    }, delayMs);
  };
  return { schedule, cancel };
}
