"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getRefreshToken, publicApiFetch, refreshAccessToken, setAccessToken, setRefreshToken, tokenFrom } from "@/lib/api";
import type { User } from "@/lib/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  reloadUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const reloadUser = useCallback(async () => {
    const me = await apiFetch<User>("/auth/me");
    setUser(me);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!getRefreshToken()) { setLoading(false); return; }
      const token = await refreshAccessToken();
      if (token && active) {
        try { await reloadUser(); } catch { setUser(null); }
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [reloadUser]);

  async function authenticate(endpoint: "login" | "signup", email: string, password: string) {
    const data = await publicApiFetch<Record<string, unknown>>(`/auth/${endpoint}`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAccessToken(tokenFrom(data, "access"));
    setRefreshToken(tokenFrom(data, "refresh"));
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `watchseq_session=1; Path=/; Max-Age=2592000; SameSite=Lax${secure}`;
    await reloadUser();
  }

  const clearAuthentication = useCallback((destination = "/login") => {
    setAccessToken(null);
    setRefreshToken(null);
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `watchseq_session=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    if (destination !== "/login") {
      window.location.replace(destination);
      return;
    }
    setUser(null);
    router.replace(destination);
  }, [router]);

  const logout = useCallback(async () => {
    try { await apiFetch("/auth/logout", { method: "POST", body: JSON.stringify({ refresh_token: getRefreshToken() }) }); } catch {}
    clearAuthentication();
  }, [clearAuthentication]);

  const deleteAccount = useCallback(async (password: string) => {
    await apiFetch("/auth/me", {
      method: "DELETE",
      body: JSON.stringify({ password }),
    });
    clearAuthentication("/?accountDeleted=1");
  }, [clearAuthentication]);

  const value = useMemo(() => ({
    user, loading, login: (e: string, p: string) => authenticate("login", e, p),
    signup: (e: string, p: string) => authenticate("signup", e, p),
    logout,
    deleteAccount,
    reloadUser,
  }), [user, loading, logout, deleteAccount, reloadUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
