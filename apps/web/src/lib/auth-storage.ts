const ACCESS_TOKEN_KEY = 'guardian_access_token';
const REFRESH_TOKEN_KEY = 'guardian_refresh_token';
const ACCESS_TOKEN_EXPIRES_AT_KEY = 'guardian_access_token_expires_at';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string, expiresIn: number): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  localStorage.setItem(ACCESS_TOKEN_EXPIRES_AT_KEY, String(Date.now() + expiresIn * 1000));
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(ACCESS_TOKEN_EXPIRES_AT_KEY);
}

export function isAccessTokenExpired(): boolean {
  if (typeof window === 'undefined') return true;

  const expiresAt = localStorage.getItem(ACCESS_TOKEN_EXPIRES_AT_KEY);
  if (!expiresAt) {
    return true;
  }

  return Date.now() >= Number(expiresAt);
}

export function isAuthenticated(): boolean {
  return Boolean(getRefreshToken());
}
