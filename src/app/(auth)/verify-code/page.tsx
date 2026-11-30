"use client";

import * as React from "react";
import { VerifyCodeForm } from "../../../features/auth/components/form/VerifyCodeForm";

export default function VerifyCodePage() {
  return (
    <React.Suspense fallback={null}>
      <VerifyCodeForm />
    </React.Suspense>
  );
}