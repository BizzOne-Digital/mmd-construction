import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { getSiteInfo } from "@/lib/content";
import { appUrl } from "@/lib/env";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", weight: ["500", "600", "700", "800"] });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteInfo();
  const title = site.seoSettings.defaultTitle || "MMD Construction";
  const description = site.seoSettings.defaultDescription || "";
  return {
    metadataBase: new URL(appUrl()),
    title: { default: title, template: `%s | ${site.companyName}` },
    description,
    applicationName: site.companyName,
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: site.companyName,
      title,
      description,
      images: [{ url: site.seoSettings.ogImage || "/images/brand/og-image.webp", width: 1200, height: 630, alt: site.companyName }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = { themeColor: "#102C4C", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* Enables scroll-reveal starting states only when JavaScript runs (content stays visible otherwise). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
