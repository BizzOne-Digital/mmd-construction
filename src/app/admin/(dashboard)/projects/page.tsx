"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, FormField, Modal, PageHeader, SkeletonRows, Spinner, Toggle, useConfirm } from "@/components/ui/kit";
import { LocalImageField } from "@/components/admin/LocalImageField";
import { SafeImage } from "@/components/shared/SafeImage";
import { PORTFOLIO_CATEGORIES } from "@/config/site";
import { formatDate } from "@/lib/utils";

type Project = {
  _id: string; title: string; slug: string; category: string; location: string; description: string; scope: string; coverImage: string; gallery: string[];
  completionDate: string | null; isFeatured: boolean; isPublished: boolean; isDemo?: boolean; displayOrder: number;
};
type Draft = Omit<Project, "_id"> & { _id?: string };
const EMPTY: Draft = { title: "", slug: "", category: "Industrial", location: "", description: "", scope: "", coverImage: "", gallery: [], completionDate: null, isFeatured: false, isPublished: false, displayOrder: 0 };

export default function Page() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <PortfolioAdmin />
    </Suspense>
  );
}

function PortfolioAdmin() {
  const params = useSearchParams();
  const { data, loading, reload, setData } = useApi<Project[]>("/api/admin/projects");
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- open the create dialog when deep-linked with ?new=1
    if (params.get("new") === "1") setEditing({ ...EMPTY });
  }, [params]);

  async function save(publish?: boolean) {
    if (!editing) return;
    setSaving(true);
    const { _id, isDemo: _demo, ...body } = editing;
    void _demo;
    const payload = { ...body, isPublished: publish ?? body.isPublished, completionDate: body.completionDate || null };
    try {
      await api(_id ? `/api/admin/projects/${_id}` : "/api/admin/projects", { method: _id ? "PUT" : "POST", body: payload });
      toast.success(payload.isPublished ? "Project published" : "Draft saved");
      setEditing(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function quickUpdate(p: Project, patch: Partial<Project>) {
    const { _id, isDemo: _d, ...rest } = p;
    void _d;
    try {
      await api(`/api/admin/projects/${_id}`, { method: "PUT", body: { ...rest, ...patch } });
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function remove(p: Project) {
    if (!(await confirm({ title: "Delete project?", message: `"${p.title}" and its images will be permanently removed.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/projects/${p._id}`, { method: "DELETE" });
      toast.success("Project deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function move(i: number, dir: -1 | 1) {
    if (!data) return;
    const next = [...data];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setData(next);
    try {
      await api("/api/admin/projects/reorder", { body: { ids: next.map((s) => s._id) } });
    } catch (e) {
      toast.error((e as Error).message);
      reload();
    }
  }

  return (
    <>
      <PageHeader
        title="Portfolio Projects"
        description="Projects shown in the Featured Projects section. Only published projects appear on the website."
        actions={
          <button className="btn-red !py-2" onClick={() => setEditing({ ...EMPTY, displayOrder: data?.length ?? 0 })}>
            <Plus className="size-4" /> Add Project
          </button>
        }
      />
      {data?.some((p) => p.isDemo) && (
        <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Records marked <strong>Sample</strong> use stock imagery and must stay unpublished. Edit them with real MMD Construction project details and photos, or delete them.
        </p>
      )}
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No portfolio projects" message="Add completed projects with photos. Until then, the website shows clearly-labelled sample cards." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((p, i) => (
            <li key={p._id} className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
              <div className="relative aspect-[16/10] bg-mist">
                {p.coverImage && <SafeImage src={p.coverImage} alt="" fill sizes="400px" className="object-cover" />}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge>{p.isPublished ? "Published" : "Draft"}</Badge>
                  {p.isFeatured && <Badge>Featured</Badge>}
                  {p.isDemo && <Badge>Sample</Badge>}
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">{p.category}</p>
                <h3 className="font-display font-bold text-navy-deep">{p.title}</h3>
                <p className="text-xs text-muted">
                  {p.location || "—"} · {p.gallery.length} gallery image{p.gallery.length === 1 ? "" : "s"}
                  {p.completionDate && ` · ${formatDate(p.completionDate)}`}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-line pt-3">
                  <button aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1.5 text-muted hover:bg-mist disabled:opacity-30">
                    <ArrowUp className="size-4" />
                  </button>
                  <button aria-label="Move later" disabled={i === data.length - 1} onClick={() => move(i, 1)} className="rounded p-1.5 text-muted hover:bg-mist disabled:opacity-30">
                    <ArrowDown className="size-4" />
                  </button>
                  <button aria-label={p.isFeatured ? "Unfeature" : "Feature"} onClick={() => quickUpdate(p, { isFeatured: !p.isFeatured })} className="rounded p-1.5 hover:bg-mist">
                    <Star className={p.isFeatured ? "size-4 fill-brand-red text-brand-red" : "size-4 text-muted"} />
                  </button>
                  {!p.isDemo && (
                    <button onClick={() => quickUpdate(p, { isPublished: !p.isPublished })} className="rounded px-2 py-1 text-xs font-semibold text-navy hover:bg-mist">
                      {p.isPublished ? "Unpublish" : "Publish"}
                    </button>
                  )}
                  <span className="flex-1" />
                  <button aria-label={`Edit ${p.title}`} onClick={() => setEditing({ ...p, completionDate: p.completionDate?.slice(0, 10) ?? null })} className="rounded p-1.5 text-navy hover:bg-mist">
                    <Pencil className="size-4" />
                  </button>
                  <button aria-label={`Delete ${p.title}`} onClick={() => remove(p)} className="rounded p-1.5 text-brand-red hover:bg-red-50">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?._id ? "Edit Portfolio Project" : "New Portfolio Project"}
        size="xl"
        footer={
          <>
            <button className="btn-outline !py-2" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn-outline !py-2" onClick={() => save(false)} disabled={saving || !editing?.title.trim()}>
              Save as Draft
            </button>
            <button className="btn-red !py-2" onClick={() => save(true)} disabled={saving || !editing?.title.trim() || !editing?.coverImage}>
              {saving && <Spinner />} Publish
            </button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            <div className="grid content-start gap-4 sm:grid-cols-2">
              <FormField label="Project title" htmlFor="p-title" className="sm:col-span-2">
                <input id="p-title" className="field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </FormField>
              <FormField label="Category" htmlFor="p-cat">
                <select id="p-cat" className="field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {PORTFOLIO_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Location" htmlFor="p-loc">
                <input id="p-loc" className="field" placeholder="e.g. Vaughan, ON" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
              </FormField>
              <FormField label="Completion date" htmlFor="p-date" hint="(optional)">
                <input id="p-date" type="date" className="field" value={editing.completionDate ?? ""} onChange={(e) => setEditing({ ...editing, completionDate: e.target.value || null })} />
              </FormField>
              <div className="flex items-end">
                <Toggle checked={editing.isFeatured} onChange={(v) => setEditing({ ...editing, isFeatured: v })} label="Featured project" />
              </div>
              <FormField label="Short description" htmlFor="p-desc" className="sm:col-span-2">
                <textarea id="p-desc" rows={4} className="field" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </FormField>
              <FormField label="Project scope" htmlFor="p-scope" hint="(optional)" className="sm:col-span-2">
                <textarea id="p-scope" rows={4} className="field" value={editing.scope} onChange={(e) => setEditing({ ...editing, scope: e.target.value })} />
              </FormField>
            </div>
            <div className="space-y-4">
              <LocalImageField label="Cover image (required to publish)" folder="projects" value={editing.coverImage} onChange={(url) => setEditing({ ...editing, coverImage: url })} aspect="aspect-[4/3]" />
              <div>
                <p className="field-label">Gallery images</p>
                <ul className="grid grid-cols-3 gap-2">
                  {editing.gallery.map((g, gi) => (
                    <li key={g + gi} className="relative aspect-square overflow-hidden rounded-md bg-mist">
                      <SafeImage src={g} alt="" fill sizes="120px" className="object-cover" />
                      <button
                        type="button"
                        aria-label="Remove gallery image"
                        onClick={() => setEditing({ ...editing, gallery: editing.gallery.filter((_, k) => k !== gi) })}
                        className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-brand-red shadow"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2">
                  <LocalImageField key={editing.gallery.length} folder="gallery" value="" aspect="aspect-[5/2]" onChange={(url) => url && setEditing((e) => (e ? { ...e, gallery: [...e.gallery, url] } : e))} />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
