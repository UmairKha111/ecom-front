import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loginAdmin, type AdminLoginPayload } from '../api/admin.api';
import { clearAdminToken, getAdminToken } from '../api/axios';

interface AdminAuthContextValue {
  token: string | null;
  isAuthenticated: boolean;
  login: (payload: AdminLoginPayload) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getAdminToken());

  useEffect(() => {
    const handleAdminUnauthorized = () => {
      clearAdminToken();
      setToken(null);
    };
    window.addEventListener('mahek:admin-unauthorized', handleAdminUnauthorized);
    return () => {
      window.removeEventListener('mahek:admin-unauthorized', handleAdminUnauthorized);
    };
  }, []);

  const login = useCallback(async (payload: AdminLoginPayload) => {
    const newToken = await loginAdmin(payload);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    clearAdminToken();
    setToken(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return ctx;
}
