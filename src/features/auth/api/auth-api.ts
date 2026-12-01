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
  tokenType: string;
  expiresIn: number;
  refreshToken?: string;
}

export interface AuthRefreshResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  refreshToken: string;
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
): Promise<AuthSessionResponse> {
  const payload: RegisterApiPayload = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    password: values.password,
  };

  const { data } = await apiClient.post<
    ApiSuccessEnvelope<AuthSessionResponse>
  >("/auth/register", payload);

  return data.data;
}

export async function loginApi(
  values: LoginFormValues
): Promise<AuthSessionResponse> {
  const payload = {
    email: values.email.trim().toLowerCase(),
    password: values.password,
  };

  const { data } = await apiClient.post<
    ApiSuccessEnvelope<AuthSessionResponse>
  >("/auth/login", payload);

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
