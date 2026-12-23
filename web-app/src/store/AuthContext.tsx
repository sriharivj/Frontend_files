import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import type { UserProfile } from '../types/fir';

interface AuthContextValue {
  userEmail: string | null;
  isGuest: boolean;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  loadingProfile: boolean;
  login: (email: string) => void;
  loginAsGuest: () => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const STORAGE_EMAIL_KEY = 'fir_user_email';
const STORAGE_GUEST_KEY = 'fir_is_guest';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userEmail, setUserEmail] = useState<string | null>(() => localStorage.getItem(STORAGE_EMAIL_KEY));
  const [isGuest, setIsGuest] = useState<boolean>(() => localStorage.getItem(STORAGE_GUEST_KEY) === 'true');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(false);

  const refreshProfile = useCallback(async () => {
    if (!userEmail) {
      setProfile(null);
      return;
    }
    setLoadingProfile(true);
    try {
      const data = await authService.getProfile(userEmail);
      setProfile(data);
    } catch {
      // Keep minimal profile fallback if network/backend fails
    } finally {
      setLoadingProfile(false);
    }
  }, [userEmail]);

  useEffect(() => {
    if (userEmail) {
      refreshProfile();
    } else {
      setProfile(null);
    }
  }, [userEmail, refreshProfile]);

  const login = useCallback((email: string) => {
    localStorage.setItem(STORAGE_EMAIL_KEY, email);
    localStorage.removeItem(STORAGE_GUEST_KEY);
    setUserEmail(email);
    setIsGuest(false);
  }, []);

  const loginAsGuest = useCallback(() => {
    localStorage.removeItem(STORAGE_EMAIL_KEY);
    localStorage.setItem(STORAGE_GUEST_KEY, 'true');
    setUserEmail(null);
    setIsGuest(true);
    setProfile(null);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_EMAIL_KEY);
    localStorage.removeItem(STORAGE_GUEST_KEY);
    setUserEmail(null);
    setIsGuest(false);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        userEmail,
        isGuest,
        isAuthenticated: Boolean(userEmail) || isGuest,
        profile,
        loadingProfile,
        login,
        loginAsGuest,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
