"use client";

import * as React from "react";
import { VerifyCodeForm } from "../../../features/auth/components/form/verify-code-form";

export default function VerifyCodePage() {
  return (
    <React.Suspense fallback={null}>
      <VerifyCodeForm />
    </React.Suspense>
  );
}