"use client";

import { PageHeader } from "@/components/ui/kit";
import { ProfileForms } from "@/components/shared/ProfileForms";

export default function AdminProfile() {
  return (
    <>
      <PageHeader title="My Profile" description="Update your details and password." />
      <ProfileForms endpoint="/api/admin/profile" />
    </>
  );
}
