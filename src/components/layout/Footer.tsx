import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { SocialIcon } from "@/components/shared/SocialIcon";
import { CurrentYear } from "@/components/layout/CurrentYear";
import { telHref } from "@/lib/utils";
import type { PublicService, SiteInfo } from "@/types";

export function Footer({ site, services }: { site: SiteInfo; services: PublicService[] }) {
  const socials = Object.entries(site.socialLinks ?? {}).filter(([, url]) => typeof url === "string" && url.startsWith("http"));
  return (
    <footer className="relative overflow-hidden bg-charcoal text-slate-300">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(80%_60%_at_100%_0%,rgb(35_69_114/0.55),transparent_60%)]" />
      <div className="container-x relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-10 lg:py-20">
        <div>
          <Logo src={site.logoLight || site.logo} variant="light" className="h-14 w-[210px]" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-slate-400">{site.footerSettings.intro}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-2.5">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`MMD Construction on ${name}`}
                    className="inline-flex size-10 items-center justify-center rounded-md border border-white/10 text-slate-300 transition hover:border-brand-red hover:bg-brand-red hover:text-white"
                  >
                    <SocialIcon name={name} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <FooterCol title="Quick Links">
          {[
            ["/", "Home"],
            ["/about", "About Us"],
            ["/services", "Services"],
            ["/contact", "Contact"],
            ["/portal/login", "Customer Portal"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="transition hover:text-white">
                {label}
              </Link>
            </li>
          ))}
        </FooterCol>
        <FooterCol title="Our Services">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services#${s.slug}`} className="transition hover:text-white">
                {s.title}
              </Link>
            </li>
          ))}
        </FooterCol>
        <FooterCol title="Contact">
          <li>
            <a href={telHref(site.phone)} className="flex gap-3 transition hover:text-white">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-red" aria-hidden /> {site.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${site.email}`} className="flex gap-3 break-all transition hover:text-white">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand-red" aria-hidden /> {site.email}
            </a>
          </li>
          <li className="flex gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand-red" aria-hidden />
            <address className="not-italic">{site.address}</address>
          </li>
          <li className="pl-7 text-xs italic text-slate-400">Serving the {site.serviceArea}</li>
          {site.publicContact && (
            <li className="pl-7 text-xs text-slate-400">
              {site.publicContact.name} · <a className="hover:text-white" href={telHref(site.publicContact.phone)}>{site.publicContact.phone}</a>
            </li>
          )}
        </FooterCol>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © <CurrentYear /> {site.companyName}. All Rights Reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <span aria-hidden className="h-3 w-px bg-white/20" />
            <Link href="/terms" className="hover:text-white">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-base font-bold text-white">{title}</h2>
      <span aria-hidden className="mt-3 block h-0.5 w-8 bg-brand-red" />
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}
