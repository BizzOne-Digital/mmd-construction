import type { Metadata } from "next";
import { PolicyPage } from "@/components/shared/PolicyPage";
import { getSiteInfo } from "@/lib/content";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy" } };

export default async function PrivacyPage() {
  const site = await getSiteInfo();
  return <PolicyPage title="Privacy Policy" body={site.policies.privacy ?? ""} reviewed={Boolean(site.policies.reviewed)} />;
}
