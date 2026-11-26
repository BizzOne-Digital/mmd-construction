import { Suspense } from "react";
import { AuthCard, LoginForm } from "@/components/forms/AuthForms";
import { SkeletonRows } from "@/components/ui/kit";

export const metadata = { title: "Customer Sign In" };

export default function PortalLoginPage() {
  return (
    <AuthCard portal="customer" title="Customer sign in" subtitle="Access your MMD Construction project portal.">
      <Suspense fallback={<SkeletonRows rows={3} />}>
        <LoginForm portal="customer" />
      </Suspense>
    </AuthCard>
  );
}
