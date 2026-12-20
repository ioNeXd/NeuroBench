const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
export const MAX_SAFE_COOKIE_BYTES = 3500;

export function getCookie(name: string, cookieSource?: string): string | null {
  const raw =
    cookieSource !== undefined
      ? cookieSource
      : typeof document !== 'undefined'
        ? document.cookie
        : '';
  if (!raw) return null;
  const encodedName = `${encodeURIComponent(name)}=`;
  const parts = raw.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(encodedName)) {
      const value = trimmed.slice(encodedName.length);
      try {
        return decodeURIComponent(value);
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function setCookie(
  name: string,
  value: string,
  maxAgeSeconds = ONE_YEAR_SECONDS,
): boolean {
  const encodedValue = encodeURIComponent(value);
  if (encodedValue.length > MAX_SAFE_COOKIE_BYTES) {
    return false;
  }
  if (typeof document === 'undefined') {
    return true;
  }
  const encodedName = encodeURIComponent(name);
  const isHttps =
    typeof window !== 'undefined' && window.location?.protocol === 'https:';

  if (isHttps) {
    // Prefer CHIPS (Partitioned) + SameSite=None for cross-origin HTTPS iframes
    document.cookie = `${encodedName}=${encodedValue}; max-age=${maxAgeSeconds}; path=/; SameSite=None; Secure; Partitioned`;
    if (getCookie(name) === value) return true;

    document.cookie = `${encodedName}=${encodedValue}; max-age=${maxAgeSeconds}; path=/; SameSite=None; Secure`;
    if (getCookie(name) === value) return true;
  }

  document.cookie = `${encodedName}=${encodedValue}; max-age=${maxAgeSeconds}; path=/; SameSite=Lax`;
  return true;
}

export function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  const encodedName = encodeURIComponent(name);
  document.cookie = `${encodedName}=; max-age=0; path=/; SameSite=Lax`;
  if (typeof window !== 'undefined' && window.location?.protocol === 'https:') {
    document.cookie = `${encodedName}=; max-age=0; path=/; SameSite=None; Secure; Partitioned`;
    document.cookie = `${encodedName}=; max-age=0; path=/; SameSite=None; Secure`;
  }
}

export function readJsonCookie<T>(name: string, cookieSource?: string): T | null {
  const val = getCookie(name, cookieSource);
  if (!val) return null;
  try {
    return JSON.parse(val) as T;
  } catch {
    return null;
  }
}

export function writeJsonCookie<T>(name: string, payload: T): boolean {
  try {
    const serialized = JSON.stringify(payload);
    return setCookie(name, serialized);
  } catch {
    return false;
  }
}
