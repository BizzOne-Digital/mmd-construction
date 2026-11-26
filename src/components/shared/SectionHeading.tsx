import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

export function SectionHeading({
  label,
  title,
  description,
  align = "left",
  className,
  invert,
  as: Tag = "h2",
}: {
  label?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  invert?: boolean;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal className={cn(align === "center" && "mx-auto text-center", "max-w-3xl", className)}>
      {label && (
        <p className={cn("eyebrow flex items-center gap-3", align === "center" && "justify-center")}>
          <span aria-hidden className="h-0.5 w-8 bg-brand-red" />
          {label}
        </p>
      )}
      <Tag className={cn("section-title mt-3", invert && "text-white")}>{title}</Tag>
      {description && <p className={cn("lead mt-4", invert && "text-slate-300")}>{description}</p>}
    </Reveal>
  );
}
