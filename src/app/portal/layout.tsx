import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Customer Portal", template: "%s | MMD Customer Portal" },
  robots: { index: false, follow: false },
};

export default function PortalRoot({ children }: { children: React.ReactNode }) {
  return children;
}
