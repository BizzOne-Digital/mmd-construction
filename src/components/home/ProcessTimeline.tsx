import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";

/** Horizontal timeline on desktop, vertical on mobile. Steps reveal progressively on scroll. */
export function ProcessTimeline({ label, heading, steps }: { label: string; heading: string; steps: { title: string; description: string }[] }) {
  return (
    <section className="relative overflow-hidden bg-navy-dark py-20 text-white sm:py-24 lg:py-28">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <div className="container-x relative">
        <SectionHeading label={label} title={heading} invert />
        <ol className="relative mt-14 grid gap-10 lg:grid-cols-4 lg:gap-8">
          <span aria-hidden className="absolute left-[27px] top-2 h-[calc(100%-1rem)] w-px bg-white/15 lg:left-0 lg:top-[27px] lg:h-px lg:w-full" />
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.15} className="relative flex gap-6 lg:block">
              <span className="relative z-10 inline-flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-brand-red bg-navy-dark font-display text-lg font-extrabold text-white shadow-[0_0_0_6px_rgb(11_29_50)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="lg:mt-7">
                <h3 className="font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-300">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
