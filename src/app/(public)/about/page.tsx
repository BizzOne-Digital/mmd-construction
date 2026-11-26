import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ContactCta } from "@/components/shared/ContactCta";
import { Reveal } from "@/components/animations/Reveal";
import { APPROACH_ICONS, CORE_VALUE_ICONS } from "@/components/shared/Icons";
import { SafeImage } from "@/components/shared/SafeImage";
import { getPage, getSiteInfo } from "@/lib/content";
import { paragraphs, parseLines } from "@/config/page-fields";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about");
  return { title: { absolute: page.seoTitle }, description: page.seoDescription, alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  const [page, site] = await Promise.all([getPage("about"), getSiteInfo()]);
  const s = page.sections;
  const hidden = new Set(page.hiddenSections);
  const industries = parseLines(s.industries.items);
  const industryImages = [s.industries.industrialImage, s.industries.commercialImage, s.industries.institutionalImage];

  return (
    <>
      <PageHero title={s.hero.heading} subtitle={s.hero.subtitle} image={s.hero.image} crumb="About Us" alt="Construction team working on a commercial building site" />

      {!hidden.has("overview") && (
        <section className="py-20 sm:py-24 lg:py-28">
          <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal from="left" className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg shadow-lift">
                <SafeImage src={s.overview.image} alt="Construction professional on a commercial job site" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              </div>
              <div aria-hidden className="absolute -bottom-5 -left-5 -z-10 hidden h-2/3 w-2/3 rounded-lg border-[6px] border-navy/10 sm:block" />
              <div className="absolute -bottom-6 right-6 rounded-md bg-navy px-6 py-4 text-white shadow-lift">
                <p className="font-display text-sm font-bold uppercase tracking-wider">Family-Owned</p>
                <p className="text-xs text-slate-300">&amp; Operated ICI Contractor</p>
              </div>
            </Reveal>
            <Reveal from="right">
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden className="h-0.5 w-8 bg-brand-red" />
                {s.overview.label}
              </p>
              <h2 className="section-title mt-3">{s.overview.heading}</h2>
              <div className="mt-6 space-y-4 leading-relaxed text-ink/80">
                {paragraphs(s.overview.body).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {!hidden.has("mission") && (
        <section className="relative overflow-hidden bg-navy-deep py-20 text-white sm:py-24">
          <div aria-hidden className="absolute -right-32 top-0 h-full w-1/2 skew-x-[-18deg] bg-white/[0.04]" />
          <Reveal className="container-x relative max-w-4xl text-center">
            <Quote className="mx-auto size-10 text-brand-red" aria-hidden />
            <p className="eyebrow mt-4">{s.mission.label}</p>
            <p className="mt-5 font-display text-2xl font-bold leading-snug sm:text-3xl lg:text-[2.1rem]">{s.mission.body}</p>
          </Reveal>
        </section>
      )}

      {!hidden.has("approach") && (
        <section className="py-20 sm:py-24 lg:py-28">
          <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div>
              <SectionHeading label={s.approach.label} title={s.approach.heading} />
              <Reveal from="left" className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-lg lg:block">
                <SafeImage src={s.approach.image} alt="Structural steel framing on a commercial construction project" fill sizes="40vw" className="object-cover" />
              </Reveal>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {parseLines(s.approach.items).map((a, i) => {
                const Icon = APPROACH_ICONS[i % APPROACH_ICONS.length];
                return (
                  <Reveal as="li" key={a.title} delay={(i % 2) * 0.08} className="card p-6 transition hover:-translate-y-1 hover:shadow-lift">
                    <Icon className="size-7 text-brand-red" strokeWidth={1.6} aria-hidden />
                    <h3 className="mt-4 font-display text-lg font-bold text-navy-deep">{a.title}</h3>
                    {a.description && <p className="mt-2 text-sm leading-relaxed text-muted">{a.description}</p>}
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {!hidden.has("industries") && (
        <section className="bg-mist py-20 sm:py-24 lg:py-28">
          <div className="container-x">
            <SectionHeading label={s.industries.label} title={s.industries.heading} align="center" />
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {industries.map((ind, i) => (
                <Reveal as="li" key={ind.title} delay={i * 0.1}>
                  <article className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-lg p-7 text-white shadow-card sm:aspect-[3/4]">
                    <SafeImage
                      src={industryImages[i] || "/images/projects/commercial-project.webp"}
                      alt={`${ind.title} - representative imagery`}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-dark via-navy-dark/60 to-navy-dark/5" />
                    <span aria-hidden className="mb-4 block h-1 w-12 bg-brand-red transition-all duration-500 group-hover:w-20" />
                    <h3 className="font-display text-2xl font-extrabold">{ind.title}</h3>
                    {ind.description && <p className="mt-2 text-sm leading-relaxed text-slate-200">{ind.description}</p>}
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {!hidden.has("values") && (
        <section className="py-20 sm:py-24 lg:py-28">
          <div className="container-x">
            <SectionHeading label={s.values.label} title={s.values.heading} />
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {parseLines(s.values.items).map((v, i) => {
                const Icon = CORE_VALUE_ICONS[i % CORE_VALUE_ICONS.length];
                return (
                  <Reveal as="li" key={v.title} delay={i * 0.07} className="group border-t-[3px] border-navy pt-6 transition-colors hover:border-brand-red">
                    <Icon className="size-8 text-navy transition-colors group-hover:text-brand-red" strokeWidth={1.5} aria-hidden />
                    <h3 className="mt-4 font-display text-xl font-extrabold text-navy-deep">{v.title}</h3>
                    {v.description && <p className="mt-2 text-sm leading-relaxed text-muted">{v.description}</p>}
                  </Reveal>
                );
              })}
            </ul>
            <Reveal className="mt-14">
              <Link href="/services" className="link-arrow">
                Explore our services <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      <ContactCta heading={s.cta.heading} description={s.cta.description} button={s.cta.button} site={site} />
    </>
  );
}

