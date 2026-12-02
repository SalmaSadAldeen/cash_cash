import { apiClient } from "@/shared/lib/api-client";
import type {
  LoginFormValues,
  RegisterFormValues,
} from "../schemas/auth-schema";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string | null;
  role: "customer" | "admin";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionResponse {
  user: AuthUser;
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  refreshToken: string;
}

export interface AuthRefreshResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  refreshToken: string;
}

export interface RegisterVerification {
  email: string;
  expiresIn?: number;
  codeExpiresIn?: number;
  [key: string]: unknown;
}

export interface RegisterApiResponse {
  user: AuthUser;
  verification: RegisterVerification;
}

interface ApiSuccessEnvelope<T> {
  data: T;
}

export interface RegisterApiPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export async function registerApi(
  values: RegisterFormValues
): Promise<RegisterApiResponse> {
  const payload: RegisterApiPayload = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    password: values.password,
  };

  const { data } = await apiClient.post<ApiSuccessEnvelope<RegisterApiResponse>>(
    "/auth/register",
    payload
  );

  return data.data;
}

export async function loginApi(
  values: LoginFormValues
): Promise<AuthSessionResponse> {
  const payload = {
    email: values.email.trim().toLowerCase(),
    password: values.password,
  };

  const { data } = await apiClient.post<ApiSuccessEnvelope<AuthSessionResponse>>(
    "/auth/login",
    payload
  );

  return data.data;
}

export interface VerifyEmailResponse {
  message?: string;
  [key: string]: unknown;
}

export async function verifyEmailApi(email: string, code: string): Promise<VerifyEmailResponse> {
  const { data } = await apiClient.post<ApiSuccessEnvelope<VerifyEmailResponse>>(
    "/auth/verify-email",
    { email: email.trim().toLowerCase(), code: code.trim() }
  );

  return data.data;
}

export async function resendVerificationApi(email: string): Promise<VerifyEmailResponse> {
  const { data } = await apiClient.post<ApiSuccessEnvelope<VerifyEmailResponse>>(
    "/auth/resend-verification",
    { email: email.trim().toLowerCase() }
  );

  return data.data;
}

export async function logoutApi(
  refreshToken?: string,
  accessToken?: string,
  allDevices = false
): Promise<void> {
  const body = allDevices
    ? { allDevices: true }
    : refreshToken
      ? { refreshToken }
      : undefined;

  await apiClient.post("/auth/logout", body, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });
}

export async function refreshApi(
  refreshToken: string
): Promise<AuthRefreshResponse> {
  const { data } = await apiClient.post<ApiSuccessEnvelope<AuthRefreshResponse>>(
    "/auth/refresh",
    { refreshToken }
  );

  return data.data;
}
