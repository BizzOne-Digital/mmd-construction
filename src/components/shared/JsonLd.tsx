import { appUrl } from "@/lib/env";
import type { SiteInfo } from "@/types";

/** LocalBusiness structured data using only verified business information (no ratings or reviews). */
export function LocalBusinessJsonLd({ site }: { site: SiteInfo }) {
  const url = appUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: site.companyName,
    url,
    telephone: `+1-${site.phone}`,
    email: site.email,
    image: `${url}${site.seoSettings.ogImage || "/images/brand/og-image.webp"}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "21-200 Edgeley Blvd.",
      addressLocality: "Concord",
      addressRegion: "ON",
      postalCode: "L4K 3Y8",
      addressCountry: "CA",
    },
    areaServed: { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
    knowsAbout: ["Industrial construction", "Commercial construction", "Institutional construction", "General contracting", "Project management", "Design build"],
    sameAs: Object.values(site.socialLinks ?? {}).filter((v) => typeof v === "string" && v.startsWith("http")),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
