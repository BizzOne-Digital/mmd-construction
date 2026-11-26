import { Suspense } from "react";
import { AuthCard, ResetPasswordForm } from "@/components/forms/AuthForms";
import { SkeletonRows } from "@/components/ui/kit";

export const metadata = { title: "Set Your Password" };

export default function PortalResetPage() {
  return (
    <AuthCard portal="customer" title="Set your password" subtitle="Create a secure password to access your project portal.">
      <Suspense fallback={<SkeletonRows rows={3} />}>
        <ResetPasswordForm portal="customer" />
      </Suspense>
    </AuthCard>
  );
}
