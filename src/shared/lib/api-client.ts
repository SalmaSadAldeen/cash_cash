// src/shared/lib/api-client.ts
"use client";

import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { normalizeApiError } from "./api-error";
import { useAuthStore } from "../../features/auth/store/use-auth-store";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  "http://localhost:3001/api/v1";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    Accept: "application/json",
  },
});

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshEnvelope {
  data: {
    accessToken: string;
    tokenType: "Bearer";
    expiresIn: number;
    refreshToken: string;
  };
}

let refreshPromise: Promise<{
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  refreshToken: string;
}> | null = null;

function generateClientRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `req_${crypto.randomUUID()}`;
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// حقن التوكن ورأس التتبع تلقائياً قبل إرسال الطلب
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (!config.headers["X-Request-Id"] && !config.headers["x-request-id"]) {
      config.headers["X-Request-Id"] = generateClientRequestId();
    }

    return config;
  },
  (error: unknown) => Promise.reject(normalizeApiError(error))
);

async function refreshSession(): Promise<RefreshEnvelope["data"]> {
  if (!refreshPromise) {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) {
      throw normalizeApiError(new Error("Refresh token is missing"));
    }

    refreshPromise = axios
      .post<RefreshEnvelope>(`${BASE_URL}/auth/refresh`, { refreshToken })
      .then((response) => response.data.data);
  }

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

// توحيد الأخطاء والتعامل مع انتهاء الجلسة (401 UNAUTHENTICATED)
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const normalized = normalizeApiError(error);
    const config = error.config as RetriableRequestConfig | undefined;
    const url = config?.url ?? "";

    const shouldRefresh =
      (normalized.status === 401 || normalized.code === "UNAUTHENTICATED") &&
      !url.includes("/auth/login") &&
      !url.includes("/auth/register") &&
      !url.includes("/auth/verify-email") &&
      !url.includes("/auth/resend-verification") &&
      !url.includes("/auth/forgot-password") &&
      !url.includes("/auth/reset-password") &&
      !url.includes("/auth/refresh") &&
      !config?._retry;

    if (shouldRefresh && config) {
      config._retry = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
          throw normalizeApiError(new Error("Refresh token is missing"));
        }

        const tokens = await refreshSession();
        useAuthStore.getState().setTokens(tokens);

        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return await apiClient.request(config as AxiosRequestConfig);
      } catch {
        useAuthStore.getState().clearSession();
        if (typeof window !== "undefined") {
          window.location.replace("/login");
        }
      }
    }

    return Promise.reject(normalized);
  }
);
