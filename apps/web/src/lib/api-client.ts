import type { AuthResponse, GlobalDashboardResponse, HealthCheckResponse } from '@guardian/types';
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './auth-storage';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type SessionExpiredHandler = () => void;

let onSessionExpired: SessionExpiredHandler | null = null;
let refreshPromise: Promise<AuthResponse> | null = null;

export function setSessionExpiredHandler(handler: SessionExpiredHandler | null): void {
  onSessionExpired = handler;
}

function handleSessionExpired(): void {
  clearTokens();
  onSessionExpired?.();
}

async function refreshAccessToken(): Promise<AuthResponse> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new ApiError('No refresh token available', 401);
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new ApiError(`Refresh failed: ${response.status}`, response.status);
  }

  const data = (await response.json()) as AuthResponse;
  setTokens(data.accessToken, data.refreshToken, data.expiresIn);
  return data;
}

function getSharedRefresh(): Promise<AuthResponse> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function refreshSession(): Promise<AuthResponse> {
  return getSharedRefresh();
}

async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
  retried = false,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  if (options.auth !== false) {
    const token = getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  if (response.status === 401 && options.auth !== false && !retried) {
    try {
      await getSharedRefresh();
      return apiRequest<T>(path, options, true);
    } catch {
      handleSessionExpired();
      throw new ApiError('Session expired', 401);
    }
  }

  if (!response.ok) {
    if (response.status === 401 && options.auth !== false) {
      handleSessionExpired();
    }

    throw new ApiError(`API request failed: ${response.status}`, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function fetchHealthCheck(): Promise<HealthCheckResponse> {
  return apiRequest<HealthCheckResponse>('/health', { auth: false });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();
  const accessToken = getAccessToken();

  if (!refreshToken) {
    return;
  }

  let tokenForLogout = accessToken;

  if (!tokenForLogout) {
    try {
      const refreshed = await getSharedRefresh();
      tokenForLogout = refreshed.accessToken;
    } catch {
      return;
    }
  }

  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenForLogout}`,
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
  } catch {
    // Local session is cleared by the caller even if revoke fails.
  }
}

export async function fetchDashboard(): Promise<GlobalDashboardResponse> {
  return apiRequest<GlobalDashboardResponse>('/dashboard');
}

export { API_BASE_URL };
