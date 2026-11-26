"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, CheckCircle2, ChevronLeft, ChevronRight, Circle, CircleDot, Download, FileText, MapPin, Megaphone, MessageSquare, X } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { Badge, EmptyState, Panel, SkeletonRows } from "@/components/ui/kit";
import { cn, formatBytes, formatDate, formatDateTime } from "@/lib/utils";

type Detail = {
  project: {
    _id: string; title: string; location: string; description: string; status: string; progress: number; startDate: string | null; estimatedCompletionDate: string | null;
    milestones: { _id: string; title: string; description: string; dueDate: string | null; status: string }[]; announcement: string; updatedAt: string;
  };
  updates: { _id: string; title: string; description: string; images: string[]; publishedAt: string }[];
  documents: { _id: string; title: string; category: string; filename: string; size: number; createdAt: string; storageId: string }[];
};

export default function PortalProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useApi<Detail>(`/api/portal/projects/${id}`);
  const [lightbox, setLightbox] = useState<{ list: string[]; i: number } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((l) => l && { ...l, i: (l.i + 1) % l.list.length });
      if (e.key === "ArrowLeft") setLightbox((l) => l && { ...l, i: (l.i - 1 + l.list.length) % l.list.length });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  if (loading && !data) return <SkeletonRows rows={8} />;
  if (error || !data) return <EmptyState title="Project not found" message="This project is not available on your account." action={<Link href="/portal/projects" className="btn-navy !py-2">Back to projects</Link>} />;
  const { project: p, updates, documents } = data;
  const photos = updates.flatMap((u) => u.images);

  return (
    <>
      <Link href="/portal/projects" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <ArrowLeft className="size-4" /> My projects
      </Link>

      <section className="relative mb-6 overflow-hidden rounded-xl bg-navy-deep p-6 text-white shadow-lift sm:p-8">
        <div aria-hidden className="absolute -right-20 top-0 h-full w-1/2 skew-x-[-18deg] bg-white/[0.04]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge>{p.status}</Badge>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{p.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {p.location || "—"}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="size-4" /> {formatDate(p.startDate)} → {formatDate(p.estimatedCompletionDate)}
              </span>
            </p>
          </div>
          <div className="w-full max-w-sm">
            <div className="flex items-end justify-between">
              <span className="text-sm text-slate-300">Overall progress</span>
              <span className="font-display text-3xl font-extrabold">{p.progress}%</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuenow={p.progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-brand-red transition-[width] duration-700" style={{ width: `${p.progress}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-400">Last updated {formatDateTime(p.updatedAt)}</p>
          </div>
        </div>
      </section>

      {p.announcement?.trim() && (
        <div className="mb-6 flex gap-3 rounded-lg border border-navy/15 bg-white p-4 shadow-card">
          <Megaphone className="mt-0.5 size-5 shrink-0 text-brand-red" />
          <p className="whitespace-pre-line text-sm text-ink">{p.announcement}</p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {p.description && (
            <Panel title="Project Overview">
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink/85">{p.description}</p>
            </Panel>
          )}

          <Panel title="Construction Updates">
            {updates.length === 0 ? (
              <p className="text-sm text-muted">No updates have been posted yet.</p>
            ) : (
              <ol className="relative space-y-6 border-l-2 border-line pl-6">
                {updates.map((u) => (
                  <li key={u._id} className="relative">
                    <span className="absolute -left-[31px] top-1 size-3.5 rounded-full border-2 border-white bg-brand-red ring-2 ring-brand-red/30" />
                    <p className="text-xs font-semibold text-muted">{formatDateTime(u.publishedAt)}</p>
                    <h3 className="font-display font-bold text-navy-deep">{u.title}</h3>
                    {u.description && <p className="mt-1 whitespace-pre-line text-sm text-ink/80">{u.description}</p>}
                    {u.images.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {u.images.map((img, i) => (
                          <button key={img} type="button" onClick={() => setLightbox({ list: u.images, i })} className="relative aspect-square overflow-hidden rounded-md bg-mist" aria-label={`Open photo ${i + 1} of ${u.title}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/api/private-files/${img}`} alt={`Progress photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Panel>

          {photos.length > 0 && (
            <Panel title={`Project Gallery (${photos.length})`}>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                {photos.map((img, i) => (
                  <button key={img + i} type="button" onClick={() => setLightbox({ list: photos, i })} className="relative aspect-square overflow-hidden rounded-md bg-mist" aria-label={`Open gallery photo ${i + 1}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/private-files/${img}`} alt="" loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                  </button>
                ))}
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Milestones">
            {p.milestones.length === 0 ? (
              <p className="text-sm text-muted">Milestones will be added as the project is planned.</p>
            ) : (
              <ol className="space-y-4">
                {p.milestones.map((m) => {
                  const Icon = m.status === "Completed" ? CheckCircle2 : m.status === "In Progress" ? CircleDot : Circle;
                  return (
                    <li key={m._id} className="flex gap-3">
                      <Icon className={cn("mt-0.5 size-5 shrink-0", m.status === "Completed" ? "text-emerald-600" : m.status === "In Progress" ? "text-brand-red" : "text-slate-300")} />
                      <div>
                        <p className="text-sm font-semibold text-ink">{m.title}</p>
                        <p className="text-xs text-muted">
                          {m.dueDate ? formatDate(m.dueDate) : "Date TBD"} · {m.status}
                        </p>
                        {m.description && <p className="mt-1 text-xs text-ink/70">{m.description}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Panel>

          <Panel title="Documents" bodyClass="p-0">
            {documents.length === 0 ? (
              <p className="p-5 text-sm text-muted">No documents shared for this project yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {documents.map((d) => (
                  <li key={d._id} className="flex items-center gap-3 px-5 py-3">
                    <FileText className="size-5 shrink-0 text-navy" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{d.title}</p>
                      <p className="truncate text-xs text-muted">
                        {d.category} · {formatBytes(d.size)}
                      </p>
                    </div>
                    <a href={`/api/private-files/${d.storageId}?download=1`} className="rounded p-2 text-navy hover:bg-mist" aria-label={`Download ${d.title}`}>
                      <Download className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Questions?">
            <p className="text-sm text-muted">Send a message to the MMD Construction team about this project.</p>
            <Link href={`/portal/messages?project=${p._id}`} className="btn-red mt-4 w-full !py-2.5">
              <MessageSquare className="size-4" /> Message the team
            </Link>
          </Panel>
        </div>
      </div>

      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/private-files/${lightbox.list[lightbox.i]}`} alt={`Photo ${lightbox.i + 1} of ${lightbox.list.length}`} className="max-h-[88dvh] max-w-full rounded-md object-contain" onClick={(e) => e.stopPropagation()} />
          <button aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" onClick={() => setLightbox(null)}>
            <X className="size-6" />
          </button>
          {lightbox.list.length > 1 && (
            <>
              <button aria-label="Previous photo" className="absolute left-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" onClick={(e) => (e.stopPropagation(), setLightbox({ ...lightbox, i: (lightbox.i - 1 + lightbox.list.length) % lightbox.list.length }))}>
                <ChevronLeft className="size-6" />
              </button>
              <button aria-label="Next photo" className="absolute right-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" onClick={(e) => (e.stopPropagation(), setLightbox({ ...lightbox, i: (lightbox.i + 1) % lightbox.list.length }))}>
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
