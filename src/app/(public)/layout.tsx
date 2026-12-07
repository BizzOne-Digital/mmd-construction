import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BackToTop } from "@/components/layout/BackToTop";
import { getServices, getSiteInfo } from "@/lib/content";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [site, services] = await Promise.all([getSiteInfo(), getServices()]);
  return (
    <>
      <Header
        logo={site.logo}
        phone={site.phone}
        email={site.email}
        ctaLabel={site.headerSettings.ctaLabel || "Let's Discuss Your Project"}
        showPortalLink={site.headerSettings.showPortalLink !== false}
        services={services.map((s) => ({ title: s.title, slug: s.slug }))}
      />
      <main id="main">{children}</main>
      <Footer site={site} services={services} />
      <BackToTop />
    </>
  );
}
