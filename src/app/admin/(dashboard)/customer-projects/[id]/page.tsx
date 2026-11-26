"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Archive, Download, FileText, ImagePlus, MessageSquare, Plus, Save, Trash2, X } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { uploadPrivateFile, IMAGE_ACCEPT } from "@/lib/client-upload";
import { Badge, EmptyState, FormField, PageHeader, Panel, Progress, SkeletonRows, Spinner, Toggle, useConfirm } from "@/components/ui/kit";
import { MultiSelect } from "@/components/admin/MultiSelect";
import { DocumentUploader } from "@/components/admin/DocumentUploader";
import { MILESTONE_STATUSES, PROJECT_STATUSES } from "@/config/site";
import { cn, formatBytes, formatDate, formatDateTime } from "@/lib/utils";

type Milestone = { _id?: string; title: string; description: string; dueDate: string | null; status: string };
type Project = {
  _id: string; title: string; location: string; description: string; status: string; progress: number; startDate: string | null; estimatedCompletionDate: string | null;
  milestones: Milestone[]; announcement: string; internalNotes?: string; isArchived: boolean; customerIds: { _id: string; name: string; email: string }[];
};
type Update = { _id: string; title: string; description: string; images: string[]; publishedAt: string; isCustomerVisible: boolean };
type Doc = { _id: string; title: string; category: string; filename: string; size: number; createdAt: string; storageId: string };
type Detail = { project: Project; updates: Update[]; documents: Doc[] };

const toDateInput = (d: string | null) => (d ? d.slice(0, 10) : "");

export default function CustomerProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useApi<Detail>(`/api/admin/customer-projects/${id}`);
  const customers = useApi<{ _id: string; name: string; email: string; companyName?: string; isActive: boolean }[]>("/api/admin/customers?all=1");
  const [tab, setTab] = useState<"details" | "updates" | "documents">("details");
  const [form, setForm] = useState<(Omit<Project, "customerIds"> & { customerIds: string[] }) | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const p = data.project;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize the editable form from freshly loaded server data
    setForm({
      ...p,
      internalNotes: p.internalNotes ?? "",
      startDate: toDateInput(p.startDate),
      estimatedCompletionDate: toDateInput(p.estimatedCompletionDate),
      milestones: p.milestones.map((m) => ({ ...m, dueDate: toDateInput(m.dueDate) })),
      customerIds: p.customerIds.map((c) => c._id),
    });
  }, [data]);

  async function save(patch?: Partial<NonNullable<typeof form>>) {
    if (!form) return;
    setSaving(true);
    const body = { ...form, ...patch };
    const { _id, ...payload } = body;
    void _id;
    try {
      await api(`/api/admin/customer-projects/${id}`, {
        method: "PUT",
        body: {
          ...payload,
          startDate: payload.startDate || null,
          estimatedCompletionDate: payload.estimatedCompletionDate || null,
          milestones: payload.milestones.map((m) => ({ ...m, dueDate: m.dueDate || null })),
        },
      });
      toast.success("Project saved");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function destroy() {
    if (!(await confirm({ title: "Delete project permanently?", message: "All updates, photos, documents, and messages for this project will be permanently deleted. Consider archiving instead.", confirmLabel: "Delete permanently", danger: true }))) return;
    try {
      await api(`/api/admin/customer-projects/${id}`, { method: "DELETE" });
      toast.success("Project deleted");
      router.replace("/admin/customer-projects");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  if (error) return <EmptyState title="Project not available" message={error} action={<Link href="/admin/customer-projects" className="btn-navy !py-2">Back to projects</Link>} />;
  if (loading && !data) return <SkeletonRows rows={8} />;
  if (!form || !data) return <SkeletonRows rows={8} />;

  const setMs = (i: number, patch: Partial<Milestone>) => setForm({ ...form, milestones: form.milestones.map((m, k) => (k === i ? { ...m, ...patch } : m)) });

  return (
    <>
      <Link href="/admin/customer-projects" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <ArrowLeft className="size-4" /> All customer projects
      </Link>
      <PageHeader
        title={data.project.title}
        description={`${data.project.location || "No location"} · ${data.project.customerIds.length} customer(s) assigned`}
        actions={
          <>
            <Link href={`/admin/messages?project=${id}`} className="btn-outline !py-2">
              <MessageSquare className="size-4" /> Messages
            </Link>
            <button className="btn-outline !py-2" onClick={() => save({ isArchived: !form.isArchived })}>
              <Archive className="size-4" /> {form.isArchived ? "Unarchive" : "Archive"}
            </button>
            <button className="btn-red !py-2" disabled={saving} onClick={() => save()}>
              {saving ? <Spinner /> : <Save className="size-4" />} Save
            </button>
          </>
        }
      />
      {form.isArchived && <p className="mb-4 rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-700">This project is archived and hidden from customers.</p>}

      <div role="tablist" className="mb-5 flex gap-1 border-b border-line">
        {(
          [
            ["details", "Details & Milestones"],
            ["updates", `Progress Updates (${data.updates.length})`],
            ["documents", `Documents (${data.documents.length})`],
          ] as const
        ).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold", tab === k ? "border-brand-red text-navy-deep" : "border-transparent text-muted hover:text-navy")}>
            {l}
          </button>
        ))}
      </div>

      {tab === "details" && (
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <Panel title="Project Details">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Project name" htmlFor="cp-title" className="md:col-span-2">
                  <input id="cp-title" className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </FormField>
                <FormField label="Location" htmlFor="cp-loc">
                  <input id="cp-loc" className="field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </FormField>
                <FormField label="Status" htmlFor="cp-status">
                  <select id="cp-status" className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Start date" htmlFor="cp-start">
                  <input id="cp-start" type="date" className="field" value={form.startDate ?? ""} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </FormField>
                <FormField label="Estimated completion" htmlFor="cp-end">
                  <input id="cp-end" type="date" className="field" value={form.estimatedCompletionDate ?? ""} onChange={(e) => setForm({ ...form, estimatedCompletionDate: e.target.value })} />
                </FormField>
                <div className="md:col-span-2">
                  <label htmlFor="cp-progress" className="field-label">
                    Progress: <span className="text-navy">{form.progress}%</span> <span className="font-normal text-muted">(set manually, never automatic)</span>
                  </label>
                  <input id="cp-progress" type="range" min={0} max={100} step={5} value={form.progress} onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })} className="w-full accent-navy" />
                  <Progress value={form.progress} className="mt-2" />
                </div>
                <FormField label="Description (visible to customers)" htmlFor="cp-desc" className="md:col-span-2">
                  <textarea id="cp-desc" rows={4} className="field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </FormField>
                <FormField label="Customer announcement" htmlFor="cp-ann" hint="(shown prominently in the portal)" className="md:col-span-2">
                  <textarea id="cp-ann" rows={3} className="field" value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} />
                </FormField>
              </div>
            </Panel>

            <Panel
              title="Milestones"
              actions={
                <button className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline" onClick={() => setForm({ ...form, milestones: [...form.milestones, { title: "", description: "", dueDate: "", status: "Upcoming" }] })}>
                  <Plus className="size-4" /> Add milestone
                </button>
              }
            >
              {form.milestones.length === 0 ? (
                <p className="text-sm text-muted">No milestones yet.</p>
              ) : (
                <ol className="space-y-3">
                  {form.milestones.map((m, i) => (
                    <li key={m._id ?? `new-${i}`} className="grid gap-3 rounded-md border border-line p-3 sm:grid-cols-[1fr_150px_150px_auto]">
                      <input aria-label="Milestone title" className="field" placeholder="Milestone title" value={m.title} onChange={(e) => setMs(i, { title: e.target.value })} />
                      <input aria-label="Due date" type="date" className="field" value={m.dueDate ?? ""} onChange={(e) => setMs(i, { dueDate: e.target.value })} />
                      <select aria-label="Milestone status" className="field" value={m.status} onChange={(e) => setMs(i, { status: e.target.value })}>
                        {MILESTONE_STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button aria-label="Remove milestone" className="rounded p-2 text-brand-red hover:bg-red-50" onClick={() => setForm({ ...form, milestones: form.milestones.filter((_, k) => k !== i) })}>
                        <X className="size-4" />
                      </button>
                      <input aria-label="Milestone description" className="field sm:col-span-4" placeholder="Description (optional)" value={m.description} onChange={(e) => setMs(i, { description: e.target.value })} />
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          </div>
          <div className="space-y-6">
            <Panel title="Customer Access">
              <MultiSelect
                label="Authorized customers"
                options={(customers.data ?? []).map((c) => ({ id: c._id, label: c.name, sub: `${c.email}${c.isActive ? "" : " · inactive"}` }))}
                value={form.customerIds}
                onChange={(v) => setForm({ ...form, customerIds: v })}
                empty="No customer accounts yet."
              />
              <p className="mt-2 text-xs text-muted">Only these accounts can see this project, its photos, documents, and messages.</p>
            </Panel>
            <Panel title="Internal Notes">
              <textarea aria-label="Internal notes" rows={8} className="field" value={form.internalNotes ?? ""} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} placeholder="Never visible to customers." />
            </Panel>
            <Panel title="Danger Zone">
              <button className="btn-outline !py-2 text-brand-red" onClick={destroy}>
                <Trash2 className="size-4" /> Delete project permanently
              </button>
            </Panel>
          </div>
        </div>
      )}

      {tab === "updates" && <UpdatesTab projectId={id} updates={data.updates} onChanged={reload} />}
      {tab === "documents" && <DocumentsTab projectId={id} documents={data.documents} onChanged={reload} />}
    </>
  );
}

function UpdatesTab({ projectId, updates, onChanged }: { projectId: string; updates: Update[]; onChanged: () => void }) {
  const confirm = useConfirm();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visible, setVisible] = useState(true);
  const [images, setImages] = useState<{ id: string; preview: string }[]>([]);
  const [uploading, setUploading] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  async function addImages(files: FileList | null) {
    if (!files) return;
    for (const f of Array.from(files)) {
      try {
        setUploading(0);
        const fid = await uploadPrivateFile(f, projectId, "image", setUploading);
        setImages((imgs) => [...imgs, { id: fid, preview: URL.createObjectURL(f) }]);
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`);
      }
    }
    setUploading(null);
  }

  async function publish() {
    setSaving(true);
    try {
      await api(`/api/admin/customer-projects/${projectId}/updates`, { body: { title, description, images: images.map((i) => i.id), isCustomerVisible: visible } });
      toast.success(visible ? "Update published to customers" : "Internal update saved");
      setTitle("");
      setDescription("");
      setImages([]);
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(u: Update) {
    if (!(await confirm({ title: "Delete update?", message: `"${u.title}" and its photos will be permanently deleted.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/customer-projects/${projectId}/updates/${u._id}`, { method: "DELETE" });
      toast.success("Update deleted");
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
      <Panel title="Post a Progress Update">
        <div className="space-y-4">
          <FormField label="Title" htmlFor="u-title">
            <input id="u-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Structural steel erection complete" />
          </FormField>
          <FormField label="Description" htmlFor="u-desc">
            <textarea id="u-desc" rows={5} className="field" value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <div>
            <p className="field-label">Progress photos (private)</p>
            <div className="grid grid-cols-4 gap-2">
              {images.map((img) => (
                <div key={img.id} className="relative aspect-square overflow-hidden rounded-md bg-mist">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.preview} alt="" className="h-full w-full object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => setImages(images.filter((i) => i.id !== img.id))} className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-brand-red">
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-line text-muted hover:border-navy hover:text-navy">
                {uploading !== null ? <span className="text-xs font-semibold">{uploading}%</span> : <ImagePlus className="size-6" />}
                <input type="file" multiple accept={IMAGE_ACCEPT} className="sr-only" onChange={(e) => addImages(e.target.files)} disabled={uploading !== null} />
              </label>
            </div>
          </div>
          <Toggle checked={visible} onChange={setVisible} label="Visible to customers" description="Turn off to keep this update internal." />
          <button className="btn-red w-full !py-2.5" disabled={saving || uploading !== null || title.trim().length < 2} onClick={publish}>
            {saving && <Spinner />} {visible ? "Publish Update" : "Save Internal Update"}
          </button>
        </div>
      </Panel>
      <div className="space-y-4">
        {updates.length === 0 ? (
          <EmptyState title="No updates yet" message="Progress updates and photos you post appear on the customer's project timeline." />
        ) : (
          updates.map((u) => (
            <article key={u._id} className="rounded-lg border border-line bg-white p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-navy-deep">{u.title}</h3>
                  <p className="text-xs text-muted">{formatDateTime(u.publishedAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={u.isCustomerVisible ? "Published" : "Draft"}>{u.isCustomerVisible ? "Customer visible" : "Internal"}</Badge>
                  <button aria-label="Delete update" className="rounded p-1.5 text-brand-red hover:bg-red-50" onClick={() => remove(u)}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              {u.description && <p className="mt-2 whitespace-pre-line text-sm text-ink/80">{u.description}</p>}
              {u.images.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {u.images.map((img) => (
                    <a key={img} href={`/api/private-files/${img}`} target="_blank" className="relative block aspect-square overflow-hidden rounded-md bg-mist">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/private-files/${img}`} alt="Progress photo" loading="lazy" className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}

function DocumentsTab({ projectId, documents, onChanged }: { projectId: string; documents: Doc[]; onChanged: () => void }) {
  const confirm = useConfirm();
  async function remove(d: Doc) {
    if (!(await confirm({ title: "Delete document?", message: `"${d.title}" will be permanently deleted.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/documents/${d._id}`, { method: "DELETE" });
      toast.success("Document deleted");
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
      <Panel title="Upload Document">
        <DocumentUploader projectId={projectId} onUploaded={onChanged} />
      </Panel>
      <Panel title="Project Documents" bodyClass="p-0">
        {documents.length === 0 ? (
          <p className="p-5 text-sm text-muted">No documents uploaded for this project.</p>
        ) : (
          <ul className="divide-y divide-line">
            {documents.map((d) => (
              <li key={d._id} className="flex items-center gap-3 px-5 py-3">
                <FileText className="size-5 shrink-0 text-navy" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{d.title}</p>
                  <p className="truncate text-xs text-muted">
                    {d.category} · {d.filename} · {formatBytes(d.size)} · {formatDate(d.createdAt)}
                  </p>
                </div>
                <a href={`/api/private-files/${d.storageId}?download=1`} className="rounded p-1.5 text-navy hover:bg-mist" aria-label={`Download ${d.title}`}>
                  <Download className="size-4" />
                </a>
                <button className="rounded p-1.5 text-brand-red hover:bg-red-50" aria-label={`Delete ${d.title}`} onClick={() => remove(d)}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
