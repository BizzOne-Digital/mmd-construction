"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Mail, Menu, Phone, UserRound, X, ArrowRight } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { cn, telHref } from "@/lib/utils";

type Props = {
  logo: string;
  phone: string;
  email: string;
  ctaLabel: string;
  showPortalLink: boolean;
  services: { title: string; slug: string }[];
};

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services", dropdown: true },
  { href: "/contact", label: "Contact" },
];

export function Header({ logo, phone, email, ctaLabel, showPortalLink, services }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close menus after client-side navigation
    setOpen(false);
    setDropdown(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDropdown(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-white/95 backdrop-blur transition-shadow duration-300 supports-[backdrop-filter]:bg-white/85",
        scrolled ? "shadow-[0_6px_24px_-12px_rgb(16_44_76/0.35)]" : "shadow-none",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-navy focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className={cn("container-x flex items-center justify-between transition-[height] duration-300", scrolled ? "h-[72px]" : "h-[84px]")}>
        <Link href="/" aria-label="MMD Construction home" className="shrink-0">
          <Logo src={logo} priority className="h-11 w-[165px] sm:h-14 sm:w-[210px]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) =>
            l.dropdown ? (
              <div
                key={l.href}
                ref={dropRef}
                className="relative"
                onMouseEnter={() => setDropdown(true)}
                onMouseLeave={() => setDropdown(false)}
                onBlur={(e) => {
                  if (!dropRef.current?.contains(e.relatedTarget as Node)) setDropdown(false);
                }}
              >
                <div className="flex items-center">
                  <NavLink href={l.href} active={isActive(l.href)}>
                    {l.label}
                  </NavLink>
                  <button
                    type="button"
                    aria-label="Show services"
                    aria-expanded={dropdown}
                    aria-haspopup="true"
                    onClick={() => setDropdown((d) => !d)}
                    className="-ml-2 rounded p-1 text-ink/70 hover:text-navy"
                  >
                    <ChevronDown className={cn("size-4 transition-transform duration-200", dropdown && "rotate-180")} />
                  </button>
                </div>
                <AnimatePresence>
                  {dropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.18 }}
                      className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-3"
                    >
                      <ul className="overflow-hidden rounded-md border border-line bg-white p-2 shadow-lift" role="menu">
                        {services.map((s) => (
                          <li key={s.slug} role="none">
                            <Link
                              role="menuitem"
                              href={`/services#${s.slug}`}
                              className="group flex items-center justify-between rounded px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-mist hover:text-navy"
                            >
                              {s.title}
                              <ArrowRight className="size-4 -translate-x-1 text-brand-red opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <NavLink key={l.href} href={l.href} active={isActive(l.href)}>
                {l.label}
              </NavLink>
            ),
          )}
          {showPortalLink && (
            <Link
              href="/portal/login"
              className="ml-3 inline-flex items-center gap-2 rounded-[4px] border border-line px-3.5 py-2 text-sm font-semibold text-navy transition hover:border-navy"
            >
              <UserRound className="size-4" /> Customer Portal
            </Link>
          )}
          <Link href="/contact" className="btn-red ml-2 !px-5 !py-2.5">
            {ctaLabel}
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md text-navy hover:bg-mist lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="overlay"
              className="fixed inset-0 top-0 z-40 bg-navy-dark/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              key="panel"
              id="mobile-menu"
              aria-label="Mobile"
              className="fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
                <Logo src={logo} className="h-10 w-[150px]" />
                <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="inline-flex size-11 items-center justify-center rounded-md text-navy hover:bg-mist">
                  <X className="size-6" />
                </button>
              </div>
              <ul className="flex-1 overflow-y-auto px-3 py-4">
                {LINKS.map((l, i) => (
                  <motion.li key={l.href} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                    <Link
                      href={l.href}
                      className={cn(
                        "flex items-center justify-between rounded-md px-4 py-3.5 font-display text-lg font-bold",
                        isActive(l.href) ? "bg-mist text-navy" : "text-ink hover:bg-mist",
                      )}
                    >
                      {l.label}
                      {isActive(l.href) && <span className="h-0.5 w-6 bg-brand-red" />}
                    </Link>
                    {l.dropdown && (
                      <ul className="mb-2 ml-4 border-l-2 border-line pl-3">
                        {services.map((s) => (
                          <li key={s.slug}>
                            <Link href={`/services#${s.slug}`} className="block rounded px-3 py-2.5 text-[15px] font-medium text-muted hover:text-navy">
                              {s.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.li>
                ))}
              </ul>
              <div className="space-y-3 border-t border-line p-5">
                <Link href="/contact" className="btn-red w-full">
                  {ctaLabel}
                </Link>
                {showPortalLink && (
                  <Link href="/portal/login" className="btn-outline w-full">
                    <UserRound className="size-4" /> Customer Portal
                  </Link>
                )}
                <a href={telHref(phone)} className="flex items-center gap-3 pt-2 text-sm font-semibold text-ink">
                  <Phone className="size-4 text-brand-red" /> {phone}
                </a>
                <a href={`mailto:${email}`} className="flex items-center gap-3 text-sm font-semibold text-ink">
                  <Mail className="size-4 text-brand-red" /> {email}
                </a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative px-4 py-3 font-display text-[15px] font-semibold transition-colors",
        active ? "text-navy-deep" : "text-ink/80 hover:text-navy-deep",
      )}
    >
      {children}
      <span
        className={cn(
          "absolute inset-x-4 -bottom-0.5 h-[3px] origin-left rounded-full bg-brand-red transition-transform duration-300",
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
        )}
      />
    </Link>
  );
}
