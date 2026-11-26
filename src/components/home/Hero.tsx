import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroMedia } from "./HeroMedia";

type Props = { eyebrow: string; heading: string; description: string; primaryCta: string; secondaryCta: string; image: string; mobileImage: string };

/**
 * Text entrance uses CSS keyframes (no JS dependency) so the hero content is visible immediately
 * and never delays Largest Contentful Paint.
 */
export function Hero({ eyebrow, heading, description, primaryCta, secondaryCta, image, mobileImage }: Props) {
  const words = heading.split(" ");
  return (
    <section className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-navy-dark sm:min-h-[660px] lg:min-h-[720px]">
      <HeroMedia image={image} mobileImage={mobileImage} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_29_50/0.96)_0%,rgb(16_44_76/0.88)_34%,rgb(16_44_76/0.45)_62%,rgb(16_44_76/0.08)_100%)] max-lg:bg-[linear-gradient(180deg,rgb(11_29_50/0.65)_0%,rgb(11_29_50/0.88)_55%,rgb(11_29_50/0.96)_100%)]" />
      <div aria-hidden className="absolute bottom-0 left-0 -z-10 h-24 w-full bg-gradient-to-t from-navy-dark/60 to-transparent" />

      <div className="container-x py-24 lg:py-28">
        <div className="max-w-[640px]">
          <span aria-hidden className="block h-1 w-16 animate-fade-up bg-brand-red" />
          <p className="mt-6 animate-fade-up font-display text-xs font-bold uppercase tracking-[0.28em] text-slate-300 [animation-delay:60ms] sm:text-sm">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-[2.35rem] font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.6rem]">
            {words.map((w, i) => (
              <span key={i} className="inline-block animate-fade-up" style={{ animationDelay: `${120 + i * 45}ms` }}>
                {w}
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-slate-200 [animation-delay:420ms] sm:text-lg">{description}</p>
          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:540ms] sm:flex-row sm:gap-4">
            <Link href="/contact#quote" className="btn-red px-8 py-3.5">
              {primaryCta}
            </Link>
            <Link href="/services" className="btn-ghost px-8 py-3.5">
              {secondaryCta} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
