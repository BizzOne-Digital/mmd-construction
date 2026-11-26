import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceIcon } from "@/components/shared/Icons";
import type { PublicService } from "@/types";

export function ServicesGrid({ label, heading, description, services }: { label: string; heading: string; description: string; services: PublicService[] }) {
  return (
    <section className="py-20 sm:py-24 lg:py-28">
      <div className="container-x">
        <SectionHeading label={label} title={heading} description={description} />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={i * 0.1} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:p-8">
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-navy-deep" />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand-red transition-transform duration-500 group-hover:scale-x-100" />
                <span className="inline-flex size-16 items-center justify-center rounded-lg bg-mist text-navy ring-1 ring-line transition-colors duration-300 group-hover:bg-navy group-hover:text-white">
                  <ServiceIcon name={s.icon} className="size-8" />
                </span>
                <h3 className="mt-6 font-display text-xl font-extrabold text-navy-deep sm:text-[1.4rem]">{s.title}</h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{s.shortDescription}</p>
                <Link href={`/services#${s.slug}`} className="link-arrow mt-6 self-start" aria-label={`Learn more about ${s.title}`}>
                  Learn More <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
