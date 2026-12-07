import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ContactCta } from "@/components/shared/ContactCta";
import { Reveal } from "@/components/animations/Reveal";
import { ServiceIcon } from "@/components/shared/Icons";
import { SafeImage } from "@/components/shared/SafeImage";
import { getPage, getServices, getSiteInfo } from "@/lib/content";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("services");
  return { title: { absolute: page.seoTitle }, description: page.seoDescription, alternates: { canonical: "/services" } };
}

export default async function ServicesPage() {
  const [page, services, site] = await Promise.all([getPage("services"), getServices(), getSiteInfo()]);
  const s = page.sections;
  return (
    <>
      <PageHero title={s.hero.heading} subtitle={s.hero.description} image={s.hero.image} crumb="Services" alt="Cranes and structural steel on a modern commercial development" />

      {!page.hiddenSections.includes("intro") && (
        <section className="pb-6 pt-20 sm:pt-24">
          <div className="container-x grid items-end gap-8 lg:grid-cols-[1.2fr_1fr]">
            <SectionHeading label={s.intro.label} title={s.intro.heading} />
            <Reveal>
              <p className="lead">{s.intro.description}</p>
              <nav aria-label="Services on this page" className="mt-6 flex flex-wrap gap-2">
                {services.map((svc) => (
                  <a key={svc.slug} href={`#${svc.slug}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white">
                    {svc.title}
                  </a>
                ))}
              </nav>
            </Reveal>
          </div>
        </section>
      )}

      {services.map((svc, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={svc.slug} id={svc.slug} className={cn("py-16 sm:py-20 lg:py-24", flip && "bg-mist")} aria-labelledby={`${svc.slug}-title`}>
            <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <Reveal from={flip ? "right" : "left"} className={cn("relative", flip && "lg:order-2")}>
                <div className="relative aspect-[7/5] overflow-hidden rounded-lg shadow-lift">
                  <SafeImage src={svc.image || "/images/services/general-contracting.webp"} alt={`${svc.title} - representative construction imagery`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                </div>
                <span className={cn("absolute -bottom-6 inline-flex size-20 items-center justify-center rounded-lg bg-navy text-white shadow-lift", flip ? "-left-3 sm:-left-6" : "-right-3 sm:-right-6")}>
                  <ServiceIcon name={svc.icon} className="size-10" />
                </span>
              </Reveal>
              <Reveal from={flip ? "left" : "right"}>
                <p className="eyebrow">{String(i + 1).padStart(2, "0")} — Service</p>
                <h2 id={`${svc.slug}-title`} className="section-title mt-3">
                  {svc.title}
                </h2>
                <p className="mt-5 leading-relaxed text-ink/80">{svc.description || svc.shortDescription}</p>
                {svc.features.length > 0 && (
                  <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                    {svc.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-[15px] font-medium text-ink">
                        <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-red/10 text-brand-red">
                          <Check className="size-3.5" strokeWidth={3} aria-hidden />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                <Link href={`/contact?service=${encodeURIComponent(svc.title)}#quote`} className="btn-red mt-9">
                  Let&apos;s Discuss Your Project <ArrowRight className="size-4" />
                </Link>
              </Reveal>
            </div>
          </section>
        );
      })}

      <ContactCta heading={s.cta.heading} description={s.cta.description} button={s.cta.button} site={site} />
    </>
  );
}
