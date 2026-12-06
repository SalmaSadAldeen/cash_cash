// src/shared/lib/api-client.ts
"use client";

import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { normalizeApiError } from "./api-error";
import { useAuthStore } from "../../features/auth/store/use-auth-store";

const configuredBaseUrl =
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:3000";

function resolveApiBaseUrl(url: string): string {
  const normalized = url.replace(/\/+$/, "");
  if (/\/api\/v1$/.test(normalized)) return normalized;
  if (/\/api$/.test(normalized)) return `${normalized}/v1`;
  return `${normalized}/api/v1`;
}

const BASE_URL = resolveApiBaseUrl(configuredBaseUrl);
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    Accept: "application/json",
  },
});

export const client = {
  api: apiClient,
};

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

let refreshPromise: Promise<RefreshEnvelope["data"]> | null = null;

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
    refreshPromise = (async () => {
      // مزامنة الستور مع localStorage أولاً تحسباً لتجديد التوكن من تبويب آخر
      if (typeof window !== "undefined") {
        await useAuthStore.persist?.rehydrate();
      }

      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) {
        throw normalizeApiError(new Error("Refresh token is missing"));
      }

      const response = await axios.post<RefreshEnvelope>(
        `${BASE_URL}/auth/refresh`,
        { refreshToken },
        { timeout: apiClient.defaults.timeout }
      );
      const tokens = response.data.data;

      // حفظ التوكنات الجديدة فوراً قبل حل الوعد لأي طلبات منتظرة
      useAuthStore.getState().setTokens(tokens);
      return tokens;
    })();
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
      !url.includes("/products") &&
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
        const tokens = await refreshSession();

        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return await apiClient.request(config as AxiosRequestConfig);
      } catch {
        useAuthStore.getState().clearSession();
        if (typeof window !== "undefined") {
          const returnUrl = `${window.location.pathname}${window.location.search}`;
          window.location.replace(
            `/login?next=${encodeURIComponent(returnUrl || "/")}`
          );
        }
      }
    }

    return Promise.reject(normalized);
  }
);