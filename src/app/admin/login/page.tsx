import { Suspense } from "react";
import { AuthCard, LoginForm } from "@/components/forms/AuthForms";
import { SkeletonRows } from "@/components/ui/kit";

export const metadata = { title: "Admin Sign In" };

export default function AdminLoginPage() {
  return (
    <AuthCard portal="admin" title="Admin sign in" subtitle="Authorized MMD Construction staff only.">
      <Suspense fallback={<SkeletonRows rows={3} />}>
        <LoginForm portal="admin" />
      </Suspense>
    </AuthCard>
  );
}
