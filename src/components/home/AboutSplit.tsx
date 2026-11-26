import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { paragraphs } from "@/config/page-fields";

export function AboutSplit({ label, heading, body, cta, image }: { label: string; heading: string; body: string; cta: string; image: string }) {
  return (
    <section className="relative overflow-hidden bg-mist">
      <div className="grid lg:grid-cols-2">
        <Reveal from="left" className="relative min-h-[340px] sm:min-h-[440px] lg:min-h-[620px]">
          <Image
            src={image}
            alt="Construction professionals reviewing a steel-framed commercial building under construction"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            quality={72}
            className="object-cover lg:[clip-path:polygon(0_0,100%_0,86%_100%,0_100%)]"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-navy-dark/40 to-transparent lg:[clip-path:polygon(0_0,100%_0,86%_100%,0_100%)]" />
          <span aria-hidden className="absolute bottom-0 right-[14%] hidden h-full w-1.5 origin-bottom skew-x-[-7.9deg] bg-brand-red lg:block" />
        </Reveal>
        <div className="flex items-center">
          <Reveal from="right" className="px-4 py-16 sm:px-8 lg:max-w-[640px] lg:px-12 lg:py-20 xl:pl-6">
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden className="h-0.5 w-8 bg-brand-red" />
              {label}
            </p>
            <h2 className="section-title mt-3">{heading}</h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/80 sm:text-base">
              {paragraphs(body).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link href="/about" className="btn-red mt-8">
              {cta} <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
