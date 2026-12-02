import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/form/LoginForm";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}