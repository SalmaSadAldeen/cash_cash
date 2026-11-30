"use client";

import * as React from "react";
import { ResetPasswordForm } from "../../../features/auth/components/form/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={null}>
      <ResetPasswordForm />
    </React.Suspense>
  );
}