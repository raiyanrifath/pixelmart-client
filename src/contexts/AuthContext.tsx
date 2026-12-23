import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { authClient } from '../lib/authClient';
import type { UserProfile } from '../../shared/types';

export interface ServerCapabilities {
  databaseConfigured: boolean;
  databaseMode?: 'atlas' | 'local';
  googleAuthEnabled: boolean;
  stripeConfigured: boolean;
  paymentMode?: 'stripe' | 'sandbox';
  aiConfigured: boolean;
  needsAdminSetup?: boolean;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  capabilities: ServerCapabilities;
  refreshUser: () => Promise<UserProfile | null>;
  signInEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpEmail: (data: { name: string; email: string; password: string; image?: string }) => Promise<{ error?: string }>;
  signInGoogle: (callbackURL?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEFAULT_CAPABILITIES: ServerCapabilities = {
  databaseConfigured: true,
  databaseMode: 'local',
  googleAuthEnabled: false,
  stripeConfigured: false,
  paymentMode: 'sandbox',
  aiConfigured: false,
  needsAdminSetup: false,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [capabilities, setCapabilities] = useState<ServerCapabilities>(DEFAULT_CAPABILITIES);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile | null; capabilities: ServerCapabilities }>('/api/me');
      setUser(data.user);
      if (data.capabilities) {
        setCapabilities(data.capabilities);
      }
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signInEmail = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await authClient.signIn.email({ email, password });
        if (res.error) {
          return { error: res.error.message || 'Invalid email or password.' };
        }
        const loaded = await refreshUser();
        if (!loaded) {
          return { error: 'Account could not be verified. Check if your account is active.' };
        }
        return {};
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'Unable to sign in.' };
      }
    },
    [refreshUser]
  );

  const signUpEmail = useCallback(
    async (data: { name: string; email: string; password: string; image?: string }) => {
      try {
        const res = await authClient.signUp.email({
          name: data.name,
          email: data.email,
          password: data.password,
          image: data.image || undefined,
        });
        if (res.error) {
          return { error: res.error.message || 'Registration failed.' };
        }
        await refreshUser();
        return {};
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'Unable to create account.' };
      }
    },
    [refreshUser]
  );

  const signInGoogle = useCallback(async (callbackURL = '/') => {
    try {
      const res = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });
      if (res.error) {
        return { error: res.error.message || 'Google sign-in failed.' };
      }
      return {};
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Google sign-in unavailable.' };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const res = await apiFetch<{ saved: boolean; wishlist: string[] }>(
        `/api/buyer/wishlist/${productId}`,
        { method: 'POST' }
      );
      setUser((prev) => (prev ? { ...prev, wishlist: res.wishlist } : prev));
      return res.saved;
    },
    []
  );

  const isWishlisted = useCallback(
    (productId: string) => Boolean(user?.wishlist?.includes(productId)),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        capabilities,
        refreshUser,
        signInEmail,
        signUpEmail,
        signInGoogle,
        signOut,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
