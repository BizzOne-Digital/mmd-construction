import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Trade Portal", template: "%s | MMD Trade Portal" },
  robots: { index: false, follow: false },
};

export default function PortalRoot({ children }: { children: React.ReactNode }) {
  return children;
}
