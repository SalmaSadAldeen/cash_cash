// src/shared/lib/api-client.ts
"use client";

import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { normalizeApiError } from "./api-error";
import { useAuthStore } from "../../features/auth/store/use-auth-store";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  "https://api.example.com/api/v1";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    Accept: "application/json",
  },
});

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

    if (!config.headers["X-Request-Id"]) {
      config.headers["X-Request-Id"] = generateClientRequestId();
    }

    return config;
  },
  (error: unknown) => Promise.reject(normalizeApiError(error))
);

// توحيد الأخطاء والتعامل مع انتهاء الجلسة (401 UNAUTHENTICATED)
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const normalized = normalizeApiError(error);

    if (
      normalized.code === "UNAUTHENTICATED" &&
      !error.config?.url?.includes("/auth/login") &&
      !error.config?.url?.includes("/auth/register")
    ) {
      useAuthStore.getState().clearSession();
    }

    return Promise.reject(normalized);
  }
);
