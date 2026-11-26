import { Suspense } from "react";
import { AuthCard, ResetPasswordForm } from "@/components/forms/AuthForms";
import { SkeletonRows } from "@/components/ui/kit";

export const metadata = { title: "Reset Password" };

export default function AdminResetPage() {
  return (
    <AuthCard portal="admin" title="Set a new password" subtitle="Choose a strong password for your admin account.">
      <Suspense fallback={<SkeletonRows rows={3} />}>
        <ResetPasswordForm portal="admin" />
      </Suspense>
    </AuthCard>
  );
}
