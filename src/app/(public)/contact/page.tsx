import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, MapPin, Navigation, Phone, UserRound } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/animations/Reveal";
import { QuoteForm } from "@/components/contact/QuoteForm";
import { getPage, getSiteInfo } from "@/lib/content";
import { telHref } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("contact");
  return { title: { absolute: page.seoTitle }, description: page.seoDescription, alternates: { canonical: "/contact" } };
}

export default async function ContactPage() {
  const [page, site] = await Promise.all([getPage("contact"), getSiteInfo()]);
  const s = page.sections;
  const mapQuery = encodeURIComponent(site.address);

  return (
    <>
      <PageHero title={s.hero.heading} subtitle={s.hero.subtitle} image={s.hero.image} crumb="Contact" alt="Modern glass commercial towers" />

      <section className="py-20 sm:py-24" id="quote">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.4fr] lg:gap-16">
          <Reveal from="left" as="div">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden className="h-0.5 w-8 bg-brand-red" />
                Get In Touch
              </p>
              <h2 className="section-title mt-3">Contact Information</h2>
              <p className="lead mt-4">Reach out directly or complete the form and our team will follow up.</p>
              <ul className="mt-8 divide-y divide-line overflow-hidden rounded-lg border border-line bg-white shadow-card">
                <InfoRow icon={<Phone className="size-5" />} label="Phone">
                  <a href={telHref(site.phone)} className="font-semibold text-navy-deep hover:text-brand-red">
                    {site.phone}
                  </a>
                </InfoRow>
                <InfoRow icon={<Mail className="size-5" />} label="Email">
                  <a href={`mailto:${site.email}`} className="break-all font-semibold text-navy-deep hover:text-brand-red">
                    {site.email}
                  </a>
                </InfoRow>
                <InfoRow icon={<MapPin className="size-5" />} label="Office">
                  <address className="not-italic text-ink">{site.address}</address>
                </InfoRow>
                <InfoRow icon={<Navigation className="size-5" />} label="Service Area">
                  <span className="text-ink">GTA and surrounding areas</span>
                </InfoRow>
                {site.publicContact && (
                  <InfoRow icon={<UserRound className="size-5" />} label="Direct Contact">
                    <span className="block text-ink">{site.publicContact.name}</span>
                    <a href={telHref(site.publicContact.phone)} className="text-sm text-navy hover:text-brand-red">
                      {site.publicContact.phone}
                    </a>
                  </InfoRow>
                )}
              </ul>
            </div>
          </Reveal>

          <Reveal from="right" className="relative rounded-xl border border-line bg-white p-6 shadow-lift sm:p-10">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-gradient-to-r from-navy via-navy to-brand-red" />
            <p className="eyebrow">{s.form.label}</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-navy-deep sm:text-3xl">{s.form.heading}</h2>
            <p className="mt-2 text-muted">{s.form.description}</p>
            <div className="mt-8">
              <Suspense fallback={<FormSkeleton />}>
                <QuoteForm successMessage={s.form.successMessage} />
              </Suspense>
            </div>
          </Reveal>
        </div>
      </section>

      {!page.hiddenSections.includes("map") && (
        <section aria-labelledby="map-title" className="bg-mist pb-20 pt-16 sm:pb-24">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="map-title" className="section-title">
                {s.map.heading}
              </h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-navy"
              >
                <Navigation className="size-4" /> Get Directions
              </a>
            </div>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-lg border border-line bg-white shadow-card sm:aspect-[21/9]">
              <iframe
                title={`Map showing ${site.address}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4 p-5">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-navy text-white">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </li>
  );
}

function FormSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-hidden>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="skeleton h-11" />
      ))}
      <div className="skeleton h-36 sm:col-span-2" />
    </div>
  );
}
