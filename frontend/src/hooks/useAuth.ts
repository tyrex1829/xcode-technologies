"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { User } from "@/lib/types";

const STORAGE_KEY = "budget-tracker-auth";

interface StoredAuth {
  token: string;
  user: User;
}

export const useAuth = () => {
  const router = useRouter();
  const [{ token, user }, setAuthState] = useState<{ token: string | null; user: User | null }>(() => {
    if (typeof window === "undefined") return { token: null, user: null };
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    try {
      const parsed = JSON.parse(raw) as StoredAuth;
      return { token: parsed.token, user: parsed.user };
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return { token: null, user: null };
    }
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const login = (next: StoredAuth) => {
    setAuthState({ token: next.token, user: next.user });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    router.push("/dashboard");
  };

  const logout = () => {
    setAuthState({ token: null, user: null });
    localStorage.removeItem(STORAGE_KEY);
    // Also clear cookie
    if (typeof document !== "undefined") {
      document.cookie = "budget_token=; path=/; max-age=0; SameSite=Lax";
    }
    router.push("/auth");
  };

  return { token, user, ready, login, logout, isAuthenticated: Boolean(token) };
};

export const useRequireAuth = () => {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth.ready && !auth.token) {
      router.push("/auth");
    }
  }, [auth.ready, auth.token, router]);

  return auth;
};
