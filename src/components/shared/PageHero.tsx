import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Inner-page banner with dark navy overlay and breadcrumbs. */
export function PageHero({ title, subtitle, image, crumb, alt }: { title: string; subtitle?: string; image: string; crumb: string; alt: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-dark">
      <Image src={image} alt={alt} fill priority sizes="100vw" quality={70} className="-z-10 object-cover opacity-90" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(11_29_50/0.95)_0%,rgb(16_44_76/0.85)_45%,rgb(16_44_76/0.35)_100%)]" />
      <div aria-hidden className="absolute -right-24 bottom-0 -z-10 hidden h-full w-1/3 skew-x-[-18deg] bg-white/[0.04] lg:block" />
      <div className="container-x py-20 sm:py-24 lg:py-32">
        <nav aria-label="Breadcrumb" className="animate-fade-up">
          <ol className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <li>
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="size-4" />
            </li>
            <li aria-current="page" className="text-white">
              {crumb}
            </li>
          </ol>
        </nav>
        <span aria-hidden className="mt-8 block h-1 w-16 bg-brand-red" />
        <h1 className="mt-6 max-w-3xl animate-fade-up font-display text-4xl font-extrabold leading-[1.08] text-white [animation-delay:80ms] sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {subtitle && <p className="mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-slate-200 [animation-delay:160ms]">{subtitle}</p>}
      </div>
    </section>
  );
}
