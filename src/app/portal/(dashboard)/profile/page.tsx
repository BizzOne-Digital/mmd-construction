"use client";

import { PageHeader } from "@/components/ui/kit";
import { ProfileForms } from "@/components/shared/ProfileForms";

export default function PortalProfile() {
  return (
    <>
      <PageHeader title="My Profile" description="Manage your contact details, preferences, and password." />
      <ProfileForms endpoint="/api/portal/profile" showPreferences />
    </>
  );
}
