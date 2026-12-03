"use client";

import * as React from "react";
import { useAuthGuard } from "@/features/auth/hooks/use-auth-guard";
import { useProfile } from "../hooks/use-profile";
import { ProfileCard } from "./ProfileCard";

export function ProfileContent() {
  const { isChecking } = useAuthGuard("/login?next=/profile");
  const { profile, isLoading, error, refetch } = useProfile();

  if (isChecking || (isLoading && !profile)) {
    return (
      <div className="w-full max-w-[540px] animate-pulse rounded-[28px] bg-background/90 p-10">
        <div className="mx-auto h-20 w-20 rounded-full bg-berry/15" />
        <div className="mx-auto mt-4 h-5 w-36 rounded-full bg-gray-light-2" />
        <div className="mt-10 space-y-5">
          <div className="h-12 rounded-2xl bg-gray-light-2/60" />
          <div className="h-12 rounded-2xl bg-gray-light-2/60" />
          <div className="h-12 rounded-2xl bg-gray-light-2/60" />
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="w-full max-w-[460px] rounded-[28px] bg-background/95 p-8 text-center shadow-sm">
        <p className="text-sm text-danger">{error.userMessage}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 cursor-pointer rounded-full bg-berry px-6 py-2.5 text-xs font-medium text-white"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return profile ? <ProfileCard user={profile} /> : null;
}