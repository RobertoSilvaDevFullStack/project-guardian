'use client';

import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  login as apiLogin,
  logout as apiLogout,
  refreshSession,
  setSessionExpiredHandler,
} from '@/lib/api-client';
import { clearTokens, isAccessTokenExpired, isAuthenticated, setTokens } from '@/lib/auth-storage';

interface AuthContextValue {
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }): ReactNode {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setIsLoggedIn(false);
      router.replace('/login');
    });

    return () => setSessionExpiredHandler(null);
  }, [router]);

  useEffect(() => {
    async function bootstrapSession(): Promise<void> {
      if (!isAuthenticated()) {
        setIsLoggedIn(false);
        setIsLoading(false);
        return;
      }

      if (isAccessTokenExpired()) {
        try {
          await refreshSession();
        } catch {
          clearTokens();
          setIsLoggedIn(false);
          setIsLoading(false);
          return;
        }
      }

      setIsLoggedIn(true);
      setIsLoading(false);
    }

    void bootstrapSession();
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await apiLogin(email, password);
      setTokens(response.accessToken, response.refreshToken, response.expiresIn);
      setIsLoggedIn(true);
      router.push('/');
    },
    [router],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      clearTokens();
      setIsLoggedIn(false);
      router.push('/login');
    }
  }, [router]);

  return (
    <AuthContext.Provider value={{ isLoggedIn, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
