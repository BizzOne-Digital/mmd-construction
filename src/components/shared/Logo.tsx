import Image from "next/image";
import { cn } from "@/lib/utils";

const DEFAULT_LOGO = "/images/brand/mmd-logo.png";

/**
 * Renders the MMD Construction logo (or the one uploaded in Admin > Settings) without altering its proportions.
 * On dark backgrounds ("light" variant) the logo sits on a white badge so the navy/grey mark stays legible.
 */
export function Logo({ src, variant = "dark", className, priority }: { src?: string; variant?: "dark" | "light"; className?: string; priority?: boolean }) {
  const url = src && !src.includes("logo-placeholder") ? src : DEFAULT_LOGO;
  const img = (
    <span className={cn("relative block h-12 w-[100px] sm:h-14 sm:w-[116px]", variant === "light" ? "" : className)}>
      <Image src={url} alt="MMD Construction" fill priority={priority} sizes="120px" className="object-contain object-left" unoptimized={url.endsWith(".svg")} />
    </span>
  );
  if (variant !== "light") return img;
  return <span className="inline-block rounded-md bg-white px-3 py-1.5">{img}</span>;
}
