"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, Info, MapPin, Pause, Play, X } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { SafeImage } from "@/components/shared/SafeImage";
import type { PublicProject } from "@/types";

const CATEGORIES = ["All", "Industrial", "Commercial", "Institutional"] as const;

export function ProjectsShowcase({ projects, isSample }: { projects: PublicProject[]; isSample: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [active, setActive] = useState<PublicProject | null>(null);

  const scrollBy = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = (card?.clientWidth ?? 360) + 24;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: dir * step, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!autoplay || paused || expanded || reduce || projects.length < 2) return;
    const t = setInterval(() => scrollBy(1), 5000);
    return () => clearInterval(t);
  }, [autoplay, paused, expanded, scrollBy, projects.length]);

  const filtered = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div>
      {isSample && (
        <p className="mb-6 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Sample project cards shown with representative stock imagery. MMD Construction project photography will be added soon.
        </p>
      )}

      {!expanded ? (
        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
          <ul
            ref={track}
            className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
            aria-label="Featured projects carousel"
          >
            {projects.map((p) => (
              <li key={p.id} className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
                <ProjectCard project={p} onOpen={() => setActive(p)} />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              <CarouselBtn label="Previous projects" onClick={() => scrollBy(-1)}>
                <ChevronLeft className="size-5" />
              </CarouselBtn>
              <CarouselBtn label="Next projects" onClick={() => scrollBy(1)}>
                <ChevronRight className="size-5" />
              </CarouselBtn>
              <CarouselBtn label={autoplay ? "Pause autoplay" : "Start autoplay"} onClick={() => setAutoplay((a) => !a)}>
                {autoplay ? <Pause className="size-4" /> : <Play className="size-4" />}
              </CarouselBtn>
            </div>
            <button type="button" onClick={() => setExpanded(true)} className="link-arrow" aria-controls="all-projects">
              View All Projects <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      ) : (
        <div id="all-projects">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="tablist" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  role="tab"
                  aria-selected={filter === c}
                  onClick={() => setFilter(c)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition",
                    filter === c ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-navy",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setExpanded(false)} className="link-arrow">
              Show Carousel
            </button>
          </div>
          <motion.ul layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((p) => (
                <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
                  <ProjectCard project={p} onOpen={() => setActive(p)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
          {filtered.length === 0 && <p className="mt-8 rounded-md bg-mist p-6 text-center text-muted">No {filter.toLowerCase()} projects to show yet.</p>}
        </div>
      )}

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </div>
  );
}

function CarouselBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-md border border-line bg-white text-navy transition hover:border-navy hover:bg-navy hover:text-white"
    >
      {children}
    </button>
  );
}

function ProjectCard({ project: p, onOpen }: { project: PublicProject; onOpen: () => void }) {
  return (
    <article className="group relative overflow-hidden rounded-lg bg-navy-dark shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <SafeImage
          src={p.coverImage}
          alt={p.isDemo ? `Representative stock image for a sample ${p.category.toLowerCase()} project` : `${p.title} - ${p.category} project in ${p.location}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/30 to-transparent" />
        <span className="absolute left-4 top-4 rounded-sm bg-white/95 px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy">{p.category}</span>
        {p.isDemo && <span className="absolute right-4 top-4 rounded-sm bg-amber-400 px-2 py-1 text-[11px] font-bold uppercase text-amber-950">Sample</span>}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <h3 className="font-display text-lg font-bold">{p.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
          <MapPin className="size-3.5" aria-hidden /> {p.location || "GTA, ON"}
        </p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-white after:absolute after:inset-0 hover:text-brand-red focus-visible:text-brand-red"
          aria-label={`View project: ${p.title}`}
        >
          View Project <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </article>
  );
}

function ProjectModal({ project, onClose }: { project: PublicProject | null; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const images = project ? [project.coverImage, ...project.gallery].filter(Boolean) : [];

  useEffect(() => {
    if (!project) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the gallery position when a different project opens
    setIndex(0);
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % Math.max(images.length, 1));
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + images.length) % Math.max(images.length, 1));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-navy-dark/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-t-xl bg-white shadow-2xl sm:rounded-xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full bg-white/90 text-navy shadow hover:bg-white"
            >
              <X className="size-5" />
            </button>
            <div className="relative aspect-[16/9] bg-navy-dark">
              {images[index] && (
                <SafeImage key={images[index]} src={images[index]} alt={`${project.title} image ${index + 1} of ${images.length}`} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
              )}
              {images.length > 1 && (
                <>
                  <button type="button" aria-label="Previous image" onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy">
                    <ChevronLeft className="size-5" />
                  </button>
                  <button type="button" aria-label="Next image" onClick={() => setIndex((i) => (i + 1) % images.length)} className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy">
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto px-5 pt-4 sm:px-8">
                {images.map((src, i) => (
                  <button key={src + i} type="button" onClick={() => setIndex(i)} aria-label={`Show image ${i + 1}`} className={cn("relative h-16 w-24 shrink-0 overflow-hidden rounded ring-2", i === index ? "ring-brand-red" : "ring-transparent opacity-70 hover:opacity-100")}>
                    <SafeImage src={src} alt="" fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
            <div className="p-5 sm:p-8">
              <p className="eyebrow">{project.category}</p>
              <h2 id="project-modal-title" className="mt-2 font-display text-2xl font-extrabold text-navy-deep sm:text-3xl">
                {project.title}
              </h2>
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                <div className="flex gap-2">
                  <dt className="font-semibold text-ink">Location:</dt>
                  <dd className="text-muted">{project.location || "GTA, ON"}</dd>
                </div>
                {project.completionDate && (
                  <div className="flex gap-2">
                    <dt className="font-semibold text-ink">Completed:</dt>
                    <dd className="text-muted">{formatDate(project.completionDate, { year: "numeric", month: "long" })}</dd>
                  </div>
                )}
              </dl>
              {project.description && <p className="mt-5 leading-relaxed text-ink/80">{project.description}</p>}
              {project.scope && (
                <div className="mt-6 rounded-md bg-mist p-5">
                  <h3 className="font-display font-bold text-navy-deep">Project Scope</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/80">{project.scope}</p>
                </div>
              )}
              {project.isDemo && <p className="mt-5 text-xs italic text-muted">Representative stock imagery. This is not a completed MMD Construction project.</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

