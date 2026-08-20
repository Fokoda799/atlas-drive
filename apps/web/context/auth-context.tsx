"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CurrentUser, LoginPayload } from "@/lib/types";
import { login as loginRequest, logout as logoutRequest, refreshSession } from "@/lib/api/auth";
import { getRefreshToken } from "@/lib/api/token-storage";

const CACHED_USER_KEY = "atlas_drive_cached_user";

interface AuthContextValue {
  user: CurrentUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");
  const router = useRouter();

  useEffect(() => {
    async function restoreSession() {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        setStatus("unauthenticated");
        return;
      }

      // TODO: replace this cached-user stopgap once the backend exposes
      // either `user` on the /auth/refresh response or a dedicated
      // GET /auth/me — right now there is no way to re-derive identity/role
      // from a bare refresh token alone.
      const tokens = await refreshSession();
      if (!tokens) {
        setStatus("unauthenticated");
        return;
      }

      const cached = window.localStorage.getItem(CACHED_USER_KEY);
      if (cached) {
        setUser(JSON.parse(cached));
        setStatus("authenticated");
      } else {
        setStatus("unauthenticated");
      }
    }

    restoreSession();
  }, []);

  const handleLogin = useCallback(async (payload: LoginPayload) => {
    const loggedInUser = await loginRequest(payload);
    window.localStorage.setItem(CACHED_USER_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    setStatus("authenticated");
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutRequest();
    window.localStorage.removeItem(CACHED_USER_KEY);
    setUser(null);
    setStatus("unauthenticated");
    router.push("/admin-panel/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, status, login: handleLogin, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
