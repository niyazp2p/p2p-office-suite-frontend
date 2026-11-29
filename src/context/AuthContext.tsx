"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AuthUser,
  ChangePasswordPayload,
  JWTPayload,
  LoginPayload,
  ResetPasswordWithCodePayload,
  TokenResponse,
} from "@/types/auth";
import {
  apiClient,
  clearAuthTokens,
  getAccessToken,
  setAuthTokens,
} from "@/lib/api-client";

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  resetPasswordWithCode: (payload: ResetPasswordWithCodePayload) => Promise<string>;
  changePassword: (payload: ChangePasswordPayload) => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseJwt(token: string): JWTPayload | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncUserFromToken = (token: string) => {
    const payload = parseJwt(token);
    if (!payload || payload.exp * 1000 < Date.now()) {
      clearAuthTokens();
      setUser(null);
      return;
    }
    setUser({
      id: payload.sub,
      role: payload.role,
      path: payload.path,
      email: "",
    });
  };

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      syncUserFromToken(token);
    }
    setIsLoading(false);
  }, []);

  const login = async (payload: LoginPayload) => {
    const data = await apiClient<TokenResponse>("/auth/login/json", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setAuthTokens(data);
    syncUserFromToken(data.access_token);
    router.push("/dashboards");
  };

  const logout = async () => {
    try {
      await apiClient("/auth/logout", { method: "POST" });
    } catch {
      // Proceed with client logout even if backend call fails
    } finally {
      clearAuthTokens();
      setUser(null);
      router.push("/login");
    }
  };

  const resetPasswordWithCode = async (
    payload: ResetPasswordWithCodePayload
  ): Promise<string> => {
    const data = await apiClient<{ detail: string }>(
      "/auth/reset-password-with-code",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    return data.detail;
  };

  const changePassword = async (
    payload: ChangePasswordPayload
  ): Promise<string> => {
    const data = await apiClient<{ detail: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return data.detail;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        resetPasswordWithCode,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}