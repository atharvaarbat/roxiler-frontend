"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/api";
import { saveAuth, clearAuth, getStoredUser } from "@/lib/auth";
import { authApi } from "@/lib/api";

interface AuthContext {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    address: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthContext | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    setLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { token, user } = await authApi.login(email, password);
      saveAuth(token, user);
      setUser(user);
      redirectByRole(user.role, router);
    },
    [router]
  );

  const register = useCallback(
    async (data: {
      name: string;
      email: string;
      address: string;
      password: string;
    }) => {
      const { token, user } = await authApi.register(data);
      saveAuth(token, user);
      setUser(user);
      redirectByRole(user.role, router);
    },
    [router]
  );

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    clearAuth();
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

function redirectByRole(
  role: string,
  router: ReturnType<typeof useRouter>
) {
  if (role === "admin") router.push("/admin");
  else if (role === "owner") router.push("/owner");
  else router.push("/stores");
}
