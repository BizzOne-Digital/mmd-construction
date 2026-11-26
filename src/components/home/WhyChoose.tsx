import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { VALUE_ICONS } from "@/components/shared/Icons";

export function WhyChoose({ label, heading, items }: { label: string; heading: string; items: { title: string; description: string }[] }) {
  return (
    <section className="py-20 sm:py-24 lg:py-28">
      <div className="container-x">
        <SectionHeading label={label} title={heading} align="center" />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {items.map((v, i) => {
            const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
            return (
              <Reveal as="li" key={v.title} delay={(i % 3) * 0.08} className="group bg-white p-7 transition-colors duration-300 hover:bg-mist sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-md border border-line text-navy transition-colors group-hover:border-brand-red group-hover:text-brand-red">
                    <Icon className="size-6" strokeWidth={1.6} aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-deep">{v.title}</h3>
                    {v.description && <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.description}</p>}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
