import { TokenResponse } from "@/types/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://p2p-office-suite.onrender.com/api/v1";

export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("p2p_access_token");
};

export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("p2p_refresh_token");
};

export const setAuthTokens = (tokens: TokenResponse): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("p2p_access_token", tokens.access_token);
  localStorage.setItem("p2p_refresh_token", tokens.refresh_token);
  document.cookie = `p2p_token=${tokens.access_token}; path=/; max-age=${tokens.expires_in}; SameSite=Lax; Secure`;
};

export const clearAuthTokens = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("p2p_access_token");
  localStorage.removeItem("p2p_refresh_token");
  document.cookie = "p2p_token=; path=/; max-age=0; SameSite=Lax; Secure";
};

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  const token = getAccessToken();

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(url, { ...options, headers });

  // Handle Token Rotation on 401
  if (response.status === 401 && !endpoint.includes("/auth/login") && !endpoint.includes("/auth/refresh")) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearAuthTokens();
      if (typeof window !== "undefined") window.location.href = "/login";
      throw new Error("Session expired. Please log in again.");
    }

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (!refreshResponse.ok) {
          throw new Error("Token rotation failed");
        }

        const data: TokenResponse = await refreshResponse.json();
        setAuthTokens(data);
        isRefreshing = false;
        onRefreshed(data.access_token);
      } catch (err) {
        isRefreshing = false;
        clearAuthTokens();
        if (typeof window !== "undefined") window.location.href = "/login";
        throw err;
      }
    }

    const retryPromise = new Promise<T>((resolve, reject) => {
      subscribeTokenRefresh(async (newToken: string) => {
        headers.set("Authorization", `Bearer ${newToken}`);
        try {
          const retryRes = await fetch(url, { ...options, headers });
          if (!retryRes.ok) {
            const err = await retryRes.json().catch(() => ({ detail: "Unknown error" }));
            return reject(new Error(err.detail || "Request failed"));
          }
          resolve(await retryRes.json());
        } catch (e) {
          reject(e);
        }
      });
    });

    return retryPromise;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: "Server error occurred" }));
    throw new Error(errorData.detail || `Request failed with code: ${response.status}`);
  }

  return response.json();
}