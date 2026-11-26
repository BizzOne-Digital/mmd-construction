import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Renders the client logo uploaded in Admin > Settings without altering its proportions.
 * Falls back to a clearly-marked temporary placeholder until the original file is supplied.
 */
export function Logo({ src, variant = "dark", className, priority }: { src?: string; variant?: "dark" | "light"; className?: string; priority?: boolean }) {
  const fallback = variant === "light" ? "/images/brand/logo-placeholder-light.svg" : "/images/brand/logo-placeholder.svg";
  const url = src || fallback;
  return (
    <span className={cn("relative block h-12 w-[180px] sm:h-14 sm:w-[210px]", className)}>
      <Image
        src={url}
        alt="MMD Construction"
        fill
        priority={priority}
        sizes="220px"
        className="object-contain object-left"
        unoptimized={url.endsWith(".svg")}
      />
    </span>
  );
}
