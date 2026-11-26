import { Reveal } from "@/components/animations/Reveal";
import { SECTOR_ICONS } from "@/components/shared/Icons";

export function Sectors({ items }: { items: { title: string; description: string }[] }) {
  return (
    <section aria-label="Construction sectors" className="relative z-10 -mt-14 sm:-mt-16">
      <div className="container-x">
        <ul className="grid divide-y divide-line overflow-hidden rounded-lg bg-white shadow-lift sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {items.map((s, i) => {
            const Icon = SECTOR_ICONS[i % SECTOR_ICONS.length];
            return (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="group flex items-center gap-4 px-6 py-6 sm:px-7 lg:py-7">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-md bg-mist text-navy transition-colors duration-300 group-hover:bg-navy group-hover:text-white">
                  <Icon className="size-6" strokeWidth={1.6} aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-navy-deep">{s.title}</h2>
                  {s.description && <p className="text-sm text-muted">{s.description}</p>}
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
