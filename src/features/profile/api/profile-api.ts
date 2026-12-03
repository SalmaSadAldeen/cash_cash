import { apiClient } from "@/shared/lib/api-client";
import type { AuthUser } from "@/features/auth/api/auth-api";

interface ApiSuccessEnvelope<T> {
  data: T;
}

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
  address?: string | null;
  currentPassword?: string;
}

export async function getProfileApi(): Promise<AuthUser> {
  const { data } = await apiClient.get<ApiSuccessEnvelope<AuthUser>>("/profile");
  return data.data;
}

export async function updateProfileApi(
  payload: UpdateProfilePayload
): Promise<AuthUser> {
  const { data } = await apiClient.patch<ApiSuccessEnvelope<AuthUser>>(
    "/profile",
    payload
  );
  return data.data;
}