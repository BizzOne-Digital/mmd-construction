"use client";

import { getImageProps } from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** Art-directed hero image (separate mobile crop) with a subtle scale-in and scroll parallax (transform only). */
export function HeroMedia({ image, mobileImage }: { image: string; mobileImage: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);

  const common = { alt: "Modern commercial building with a glass entrance at dusk", sizes: "100vw", quality: 75, priority: true };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: image, width: 2400, height: 1300 });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: mobileImage, width: 1080, height: 1350 });

  return (
    <div ref={ref} className="absolute inset-0 -z-20">
      <motion.div
        style={{ y }}
        initial={reduce ? false : { scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop} sizes="100vw" />
          <source media="(max-width: 767px)" srcSet={mobile} sizes="100vw" />
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img {...rest} fetchPriority="high" className="h-full w-full object-cover object-[70%_center]" />
        </picture>
      </motion.div>
    </div>
  );
}
