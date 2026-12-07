import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { telHref } from "@/lib/utils";
import type { SiteInfo } from "@/types";

/** Full-width navy CTA band with Toronto skyline - inspired by the approved reference. */
export function ContactCta({ heading, description, button, site }: { heading: string; description: string; button: string; site: SiteInfo }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep">
      <Image src="/images/banners/toronto-cta.webp" alt="" fill sizes="100vw" quality={70} className="-z-10 object-cover object-bottom opacity-40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,#0B1D32_0%,rgb(16_44_76/0.94)_48%,rgb(35_69_114/0.55)_100%)]" />
      <div aria-hidden className="absolute -left-40 top-0 -z-10 h-full w-[55%] skew-x-[-20deg] bg-white/[0.03]" />
      <div className="container-x grid items-center gap-12 py-16 lg:grid-cols-[1.25fr_1fr] lg:py-20">
        <Reveal from="left">
          <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">{heading}</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">{description}</p>
          <Link href="/contact#quote" className="btn-red mt-8">
            {button} <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <Reveal from="right" delay={0.1}>
          <ul className="space-y-6 border-white/15 lg:border-l lg:pl-12">
            <CtaItem icon={<Phone className="size-5" />} label="Call Us">
              <a href={telHref(site.phone)} className="hover:text-white">
                {site.phone}
              </a>
            </CtaItem>
            <CtaItem icon={<Mail className="size-5" />} label="Email">
              <a href={`mailto:${site.email}`} className="break-all hover:text-white">
                {site.email}
              </a>
            </CtaItem>
            <CtaItem icon={<MapPin className="size-5" />} label="Location">
              Vaughan, Ontario, Canada
              <span className="block text-sm italic text-slate-400">Serving the GTA and surrounding areas</span>
            </CtaItem>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function CtaItem({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-white/10 text-white ring-1 ring-white/15">{icon}</span>
      <div>
        <p className="font-display text-sm font-bold uppercase tracking-wider text-white">{label}</p>
        <div className="mt-1 text-slate-200">{children}</div>
      </div>
    </li>
  );
}
