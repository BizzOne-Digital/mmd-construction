"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Archive, Download, FileText, ImagePlus, MessageSquare, Paperclip, Save, Trash2, X } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { uploadPrivateFile, IMAGE_ACCEPT } from "@/lib/client-upload";
import { Badge, EmptyState, FormField, PageHeader, Panel, SkeletonRows, Spinner, Toggle, useConfirm } from "@/components/ui/kit";
import { MultiSelect } from "@/components/admin/MultiSelect";
import { DocumentUploader } from "@/components/admin/DocumentUploader";
import { BID_STATUSES, PROJECT_STATUSES, TRADE_CATEGORIES } from "@/config/site";
import { cn, formatBytes, formatDate, formatDateTime, formatMoney } from "@/lib/utils";

type Project = {
  _id: string; title: string; location: string; description: string; status: string; tradesRequired: string[]; bidDueDate: string | null;
  siteVisit: string; openToAllTrades: boolean; announcement: string; internalNotes?: string; isArchived: boolean;
  customerIds: { _id: string; name: string; email: string }[];
};
type Update = { _id: string; title: string; description: string; images: string[]; publishedAt: string; isCustomerVisible: boolean };
type Doc = { _id: string; title: string; category: string; filename: string; size: number; createdAt: string; storageId: string };
type Bid = {
  _id: string; amount: number; notes: string; fileId: string | null; filename: string; status: string; submittedAt: string; trade: string;
  tradeId: { _id: string; name: string; email: string; companyName?: string; phone?: string; trade?: string } | null;
};
type Detail = { project: Project; updates: Update[]; documents: Doc[]; bids: Bid[] };
type Form = Omit<Project, "customerIds"> & { customerIds: string[] };

/** datetime-local value in the browser's timezone. */
const toLocalInput = (d: string | null) => {
  if (!d) return "";
  const dt = new Date(d);
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function TenderDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useApi<Detail>(`/api/admin/customer-projects/${id}`);
  const trades = useApi<{ _id: string; name: string; email: string; companyName?: string; trade?: string; isActive: boolean }[]>("/api/admin/customers?all=1");
  const [tab, setTab] = useState<"details" | "bids" | "updates" | "documents">("details");
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const p = data.project;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize the editable form from freshly loaded server data
    setForm({
      ...p,
      tradesRequired: p.tradesRequired ?? [],
      siteVisit: p.siteVisit ?? "",
      openToAllTrades: p.openToAllTrades !== false,
      internalNotes: p.internalNotes ?? "",
      bidDueDate: toLocalInput(p.bidDueDate),
      customerIds: p.customerIds.map((c) => c._id),
    });
  }, [data]);

  async function save(patch?: Partial<Form>) {
    if (!form) return;
    setSaving(true);
    const { _id, ...payload } = { ...form, ...patch };
    void _id;
    try {
      await api(`/api/admin/customer-projects/${id}`, {
        method: "PUT",
        body: { ...payload, bidDueDate: payload.bidDueDate ? new Date(payload.bidDueDate).toISOString() : null },
      });
      toast.success("Tender saved");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function destroy() {
    if (!(await confirm({ title: "Delete tender permanently?", message: "All documents, updates, bids, and Q&A for this tender will be permanently deleted. Consider archiving instead.", confirmLabel: "Delete permanently", danger: true }))) return;
    try {
      await api(`/api/admin/customer-projects/${id}`, { method: "DELETE" });
      toast.success("Tender deleted");
      router.replace("/admin/customer-projects");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  if (error) return <EmptyState title="Tender not available" message={error} action={<Link href="/admin/customer-projects" className="btn-navy !py-2">Back to tenders</Link>} />;
  if (loading && !data) return <SkeletonRows rows={8} />;
  if (!form || !data) return <SkeletonRows rows={8} />;

  return (
    <>
      <Link href="/admin/customer-projects" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <ArrowLeft className="size-4" /> All tenders
      </Link>
      <PageHeader
        title={data.project.title}
        description={`${data.project.location || "No location"} · ${data.bids.length} bid(s) received`}
        actions={
          <>
            <Link href={`/admin/messages?project=${id}`} className="btn-outline !py-2">
              <MessageSquare className="size-4" /> Q&amp;A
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
      {form.isArchived && <p className="mb-4 rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-700">This tender is archived and hidden from trades.</p>}
      {!form.isArchived && form.status === "Draft" && <p className="mb-4 rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-900">Draft: trades cannot see this tender. Set the status to &quot;Open for Bids&quot; and save to publish it.</p>}

      <div role="tablist" className="mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {(
          [
            ["details", "Tender Details"],
            ["bids", `Bids (${data.bids.length})`],
            ["documents", `Documents (${data.documents.length})`],
            ["updates", `Addenda & Updates (${data.updates.length})`],
          ] as const
        ).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold", tab === k ? "border-brand-red text-navy-deep" : "border-transparent text-muted hover:text-navy")}>
            {l}
          </button>
        ))}
      </div>

      {tab === "details" && (
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <Panel title="Tender Details">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Tender / project name" htmlFor="cp-title" className="md:col-span-2">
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
                <FormField label="Bids close" htmlFor="cp-due" hint="(date and time)">
                  <input id="cp-due" type="datetime-local" className="field" value={form.bidDueDate ?? ""} onChange={(e) => setForm({ ...form, bidDueDate: e.target.value })} />
                </FormField>
                <FormField label="Site visit" htmlFor="cp-visit" hint="(optional)">
                  <input id="cp-visit" className="field" placeholder="e.g. Mandatory, Tue 10 AM on site" value={form.siteVisit} onChange={(e) => setForm({ ...form, siteVisit: e.target.value })} />
                </FormField>
                <div className="md:col-span-2">
                  <MultiSelect
                    label="Trades required"
                    options={TRADE_CATEGORIES.map((t) => ({ id: t, label: t }))}
                    value={form.tradesRequired}
                    onChange={(v) => setForm({ ...form, tradesRequired: v })}
                    empty=""
                  />
                </div>
                <FormField label="Scope of work (visible to trades)" htmlFor="cp-desc" className="md:col-span-2">
                  <textarea id="cp-desc" rows={6} className="field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </FormField>
                <FormField label="Notice to bidders" htmlFor="cp-ann" hint="(shown prominently in the portal)" className="md:col-span-2">
                  <textarea id="cp-ann" rows={3} className="field" value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} />
                </FormField>
              </div>
            </Panel>
          </div>
          <div className="space-y-6">
            <Panel title="Who Can Bid">
              <Toggle checked={form.openToAllTrades} onChange={(v) => setForm({ ...form, openToAllTrades: v })} label="Open to all trades" description="Every active trade account can see and bid on this tender." />
              {!form.openToAllTrades && (
                <div className="mt-4">
                  <MultiSelect
                    label="Invited trades"
                    options={(trades.data ?? []).map((c) => ({ id: c._id, label: c.companyName || c.name, sub: `${c.trade || "Trade not set"} · ${c.email}${c.isActive ? "" : " · inactive"}` }))}
                    value={form.customerIds}
                    onChange={(v) => setForm({ ...form, customerIds: v })}
                    empty="No trade accounts yet."
                  />
                  <p className="mt-2 text-xs text-muted">Only invited trades can see this tender, its documents, and Q&amp;A.</p>
                </div>
              )}
            </Panel>
            <Panel title="Internal Notes">
              <textarea aria-label="Internal notes" rows={8} className="field" value={form.internalNotes ?? ""} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} placeholder="Never visible to trades." />
            </Panel>
            <Panel title="Danger Zone">
              <button className="btn-outline !py-2 text-brand-red" onClick={destroy}>
                <Trash2 className="size-4" /> Delete tender permanently
              </button>
            </Panel>
          </div>
        </div>
      )}

      {tab === "bids" && <BidsTab bids={data.bids} onChanged={reload} />}
      {tab === "updates" && <UpdatesTab projectId={id} updates={data.updates} onChanged={reload} />}
      {tab === "documents" && <DocumentsTab projectId={id} documents={data.documents} onChanged={reload} />}
    </>
  );
}

function BidsTab({ bids, onChanged }: { bids: Bid[]; onChanged: () => void }) {
  async function setStatus(b: Bid, status: string) {
    try {
      await api(`/api/admin/bids/${b._id}`, { method: "PATCH", body: { status } });
      toast.success("Bid status updated");
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  if (bids.length === 0) return <EmptyState title="No bids yet" message="Bids submitted by trades through the Trade Portal will appear here, sorted from lowest to highest." />;
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-mist text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Trade</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Attachment</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bids.map((b, i) => (
              <tr key={b._id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-semibold text-navy-deep">{b.tradeId?.companyName || b.tradeId?.name || "Removed account"}</p>
                  <p className="text-xs text-muted">{b.trade || b.tradeId?.trade || "—"}</p>
                  {b.tradeId && <p className="text-xs text-muted">{b.tradeId.name} · {b.tradeId.email}{b.tradeId.phone ? ` · ${b.tradeId.phone}` : ""}</p>}
                </td>
                <td className="px-4 py-3">
                  <p className="font-display font-bold text-navy-deep">{formatMoney(b.amount)}</p>
                  {i === 0 && bids.length > 1 && <Badge tone="Published">Lowest</Badge>}
                </td>
                <td className="max-w-xs px-4 py-3 text-xs text-ink/80">
                  <p className="line-clamp-4 whitespace-pre-line">{b.notes || "—"}</p>
                </td>
                <td className="px-4 py-3">
                  {b.fileId ? (
                    <a href={`/api/private-files/${b.fileId}?download=1`} className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline">
                      <Paperclip className="size-3.5" /> {b.filename || "Download"}
                    </a>
                  ) : (
                    <span className="text-xs text-muted">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted">{formatDateTime(b.submittedAt)}</td>
                <td className="px-4 py-3">
                  <select aria-label="Bid status" className="field !py-1.5 text-xs" value={b.status} onChange={(e) => setStatus(b, e.target.value)}>
                    {BID_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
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
      toast.success(visible ? "Update published to trades" : "Internal update saved");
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
      <Panel title="Post an Addendum or Update">
        <div className="space-y-4">
          <FormField label="Title" htmlFor="u-title">
            <input id="u-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Addendum #1: revised door schedule" />
          </FormField>
          <FormField label="Description" htmlFor="u-desc">
            <textarea id="u-desc" rows={5} className="field" value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <div>
            <p className="field-label">Photos (optional, private)</p>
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
          <Toggle checked={visible} onChange={setVisible} label="Visible to trades" description="Turn off to keep this note internal." />
          <button className="btn-red w-full !py-2.5" disabled={saving || uploading !== null || title.trim().length < 2} onClick={publish}>
            {saving && <Spinner />} {visible ? "Publish Update" : "Save Internal Update"}
          </button>
        </div>
      </Panel>
      <div className="space-y-4">
        {updates.length === 0 ? (
          <EmptyState title="No addenda yet" message="Addenda and updates you post appear on the tender page for trades." />
        ) : (
          updates.map((u) => (
            <article key={u._id} className="rounded-lg border border-line bg-white p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-navy-deep">{u.title}</h3>
                  <p className="text-xs text-muted">{formatDateTime(u.publishedAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={u.isCustomerVisible ? "Published" : "Draft"}>{u.isCustomerVisible ? "Visible to trades" : "Internal"}</Badge>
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
                      <img src={`/api/private-files/${img}`} alt="Tender photo" loading="lazy" className="h-full w-full object-cover" />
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
      <Panel title="Tender Documents" bodyClass="p-0">
        {documents.length === 0 ? (
          <p className="p-5 text-sm text-muted">No documents uploaded for this tender.</p>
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
