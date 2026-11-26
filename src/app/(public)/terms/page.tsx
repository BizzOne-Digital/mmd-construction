import type { Metadata } from "next";
import { PolicyPage } from "@/components/shared/PolicyPage";
import { getSiteInfo } from "@/lib/content";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms" } };

export default async function TermsPage() {
  const site = await getSiteInfo();
  return <PolicyPage title="Terms of Use" body={site.policies.terms ?? ""} reviewed={Boolean(site.policies.reviewed)} />;
}
