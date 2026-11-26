import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Sectors } from "@/components/home/Sectors";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { AboutSplit } from "@/components/home/AboutSplit";
import { WhyChoose } from "@/components/home/WhyChoose";
import { ProjectsShowcase } from "@/components/home/ProjectsShowcase";
import { ProcessTimeline } from "@/components/home/ProcessTimeline";
import { ContactCta } from "@/components/shared/ContactCta";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LocalBusinessJsonLd } from "@/components/shared/JsonLd";
import { getPage, getPublishedProjects, getServices, getSiteInfo } from "@/lib/content";
import { parseLines } from "@/config/page-fields";
import { DEMO_PROJECTS } from "@/config/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  return { title: { absolute: page.seoTitle }, description: page.seoDescription, alternates: { canonical: "/" } };
}

export default async function HomePage() {
  const [page, services, projects, site] = await Promise.all([getPage("home"), getServices(), getPublishedProjects(), getSiteInfo()]);
  const s = page.sections;
  const hidden = new Set(page.hiddenSections);
  const isSample = projects.length === 0;

  const blocks: Record<string, React.ReactNode> = {
    sectors: <Sectors key="sectors" items={parseLines(s.sectors.items)} />,
    services: <ServicesGrid key="services" label={s.services.label} heading={s.services.heading} description={s.services.description} services={services} />,
    about: <AboutSplit key="about" {...(s.about as { label: string; heading: string; body: string; cta: string; image: string })} />,
    why: <WhyChoose key="why" label={s.why.label} heading={s.why.heading} items={parseLines(s.why.items)} />,
    projects: (
      <section key="projects" id="projects" className="bg-mist py-20 sm:py-24 lg:py-28">
        <div className="container-x">
          <SectionHeading label={s.projects.label} title={s.projects.heading} description={s.projects.description} className="mb-10" />
          <ProjectsShowcase projects={isSample ? DEMO_PROJECTS : projects} isSample={isSample} />
        </div>
      </section>
    ),
    process: <ProcessTimeline key="process" label={s.process.label} heading={s.process.heading} steps={parseLines(s.process.items)} />,
    cta: <ContactCta key="cta" heading={s.cta.heading} description={s.cta.description} button={s.cta.button} site={site} />,
  };

  return (
    <>
      <LocalBusinessJsonLd site={site} />
      <Hero {...(s.hero as Parameters<typeof Hero>[0])} />
      {page.sectionOrder.filter((k) => !hidden.has(k) && blocks[k]).map((k) => blocks[k])}
    </>
  );
}
