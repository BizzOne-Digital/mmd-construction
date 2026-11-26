"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Save } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { FormField, PageHeader, Panel, SkeletonRows, Spinner } from "@/components/ui/kit";
import { LocalImageField } from "@/components/admin/LocalImageField";
import type { PageDef } from "@/config/page-fields";
import { cn, formatDateTime } from "@/lib/utils";

type PageRow = { slug: string; title: string; path: string; updatedAt: string | null };
type PageDetail = { def: PageDef; sections: Record<string, Record<string, string>>; sectionOrder: string[]; hiddenSections: string[]; seoTitle: string; seoDescription: string };

export default function PagesAdmin() {
  const list = useApi<PageRow[]>("/api/admin/pages");
  const [slug, setSlug] = useState("home");
  const detail = useApi<PageDetail>(`/api/admin/pages/${slug}`);
  const [form, setForm] = useState<PageDetail | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (detail.data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize the editor from loaded server data
      setForm(structuredClone(detail.data));
      setDirty(false);
    }
  }, [detail.data]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setField = (section: string, key: string, value: string) => {
    setForm((f) => (f ? { ...f, sections: { ...f.sections, [section]: { ...f.sections[section], [key]: value } } } : f));
    setDirty(true);
  };

  const move = (key: string, dir: -1 | 1) => {
    setForm((f) => {
      if (!f) return f;
      const order = [...f.sectionOrder];
      const i = order.indexOf(key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= order.length) return f;
      [order[i], order[j]] = [order[j], order[i]];
      return { ...f, sectionOrder: order };
    });
    setDirty(true);
  };

  const toggleHidden = (key: string) => {
    setForm((f) => (f ? { ...f, hiddenSections: f.hiddenSections.includes(key) ? f.hiddenSections.filter((k) => k !== key) : [...f.hiddenSections, key] } : f));
    setDirty(true);
  };

  async function save() {
    if (!form) return;
    setSaving(true);
    try {
      await api(`/api/admin/pages/${slug}`, {
        method: "PUT",
        body: { sections: form.sections, sectionOrder: form.sectionOrder, hiddenSections: form.hiddenSections, seoTitle: form.seoTitle, seoDescription: form.seoDescription },
      });
      toast.success("Page saved", { description: "The live website has been updated." });
      setDirty(false);
      list.reload();
    } catch (e) {
      toast.error("Could not save page", { description: (e as Error).message });
    } finally {
      setSaving(false);
    }
  }

  const switchPage = (s: string) => {
    if (dirty && !window.confirm("You have unsaved changes. Discard them?")) return;
    setForm(null);
    setSlug(s);
  };

  const sectionsInOrder = form
    ? [
        ...form.def.sections.filter((s) => !s.orderable),
        ...form.sectionOrder.map((k) => form.def.sections.find((s) => s.key === k)).filter((s): s is PageDef["sections"][number] => Boolean(s)),
        ...form.def.sections.filter((s) => s.orderable && !form.sectionOrder.includes(s.key)),
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Website Pages"
        description="Edit structured content for each public page. Changes go live as soon as you save."
        actions={
          <button type="button" onClick={save} disabled={!form || saving || !dirty} className="btn-red !py-2">
            {saving ? <Spinner /> : <Save className="size-4" />} Save changes
          </button>
        }
      />
      <div role="tablist" className="mb-6 flex flex-wrap gap-2">
        {(list.data ?? []).map((p) => (
          <button
            key={p.slug}
            role="tab"
            aria-selected={slug === p.slug}
            onClick={() => switchPage(p.slug)}
            className={cn("rounded-md border px-4 py-2 text-left text-sm font-semibold transition", slug === p.slug ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-navy")}
          >
            {p.title}
            <span className={cn("block text-[11px] font-normal", slug === p.slug ? "text-slate-300" : "text-muted")}>{p.updatedAt ? `Saved ${formatDateTime(p.updatedAt)}` : "Using defaults"}</span>
          </button>
        ))}
      </div>

      {!form ? (
        <SkeletonRows rows={8} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            {sectionsInOrder.map((sec) => {
              const hidden = form.hiddenSections.includes(sec.key);
              const orderIdx = form.sectionOrder.indexOf(sec.key);
              return (
                <Panel
                  key={sec.key}
                  title={sec.label}
                  className={cn(hidden && "opacity-60")}
                  actions={
                    <div className="flex items-center gap-1">
                      {sec.orderable && (
                        <>
                          <button type="button" aria-label={`Move ${sec.label} up`} disabled={orderIdx <= 0} onClick={() => move(sec.key, -1)} className="rounded p-1.5 text-muted hover:bg-mist hover:text-navy disabled:opacity-30">
                            <ArrowUp className="size-4" />
                          </button>
                          <button type="button" aria-label={`Move ${sec.label} down`} disabled={orderIdx === form.sectionOrder.length - 1} onClick={() => move(sec.key, 1)} className="rounded p-1.5 text-muted hover:bg-mist hover:text-navy disabled:opacity-30">
                            <ArrowDown className="size-4" />
                          </button>
                        </>
                      )}
                      {sec.key !== "hero" && sec.key !== "form" && (
                        <button type="button" onClick={() => toggleHidden(sec.key)} className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold text-muted hover:bg-mist hover:text-navy">
                          {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {hidden ? "Hidden" : "Visible"}
                        </button>
                      )}
                    </div>
                  }
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    {sec.fields.map((f) => {
                      const id = `${sec.key}-${f.key}`;
                      const value = form.sections[sec.key]?.[f.key] ?? "";
                      if (f.type === "image")
                        return (
                          <LocalImageField key={id} label={f.label} folder="pages" value={value} onChange={(url) => setField(sec.key, f.key, url || f.default)} hint="Removing restores the default image." />
                        );
                      if (f.type === "text")
                        return (
                          <FormField key={id} label={f.label} htmlFor={id} className="md:col-span-2">
                            <input id={id} className="field" value={value} onChange={(e) => setField(sec.key, f.key, e.target.value)} />
                          </FormField>
                        );
                      return (
                        <FormField key={id} label={f.label} htmlFor={id} className="md:col-span-2" hint={f.type === "lines" ? "(one per line · Title | Description)" : undefined}>
                          <textarea id={id} rows={f.type === "lines" ? 6 : 4} className="field resize-y font-[inherit]" value={value} onChange={(e) => setField(sec.key, f.key, e.target.value)} />
                        </FormField>
                      );
                    })}
                  </div>
                </Panel>
              );
            })}
          </div>
          <div className="space-y-5 xl:sticky xl:top-24 xl:self-start">
            <Panel title="SEO Metadata">
              <div className="space-y-4">
                <FormField label="SEO title" htmlFor="seoTitle" hint={`(${form.seoTitle.length}/60 recommended)`}>
                  <input id="seoTitle" className="field" value={form.seoTitle} onChange={(e) => (setForm({ ...form, seoTitle: e.target.value }), setDirty(true))} />
                </FormField>
                <FormField label="Meta description" htmlFor="seoDescription" hint={`(${form.seoDescription.length}/160)`}>
                  <textarea id="seoDescription" rows={4} className="field" value={form.seoDescription} onChange={(e) => (setForm({ ...form, seoDescription: e.target.value }), setDirty(true))} />
                </FormField>
              </div>
            </Panel>
            <Panel title="Preview">
              <Link href={form.def.path} target="_blank" className="btn-outline w-full !py-2">
                <ExternalLink className="size-4" /> Open {form.def.title} page
              </Link>
              {dirty && <p className="mt-3 text-xs font-semibold text-amber-700">You have unsaved changes.</p>}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
