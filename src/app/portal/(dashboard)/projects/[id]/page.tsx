"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, CalendarClock, Download, FileText, HardHat, MapPin, Megaphone, MessageSquare, Paperclip, Send, X } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { uploadPrivateFile } from "@/lib/client-upload";
import { Badge, EmptyState, FormField, Panel, SkeletonRows, Spinner } from "@/components/ui/kit";
import { formatBytes, formatDateTime, formatMoney } from "@/lib/utils";

type MyBid = { _id: string; amount: number; notes: string; fileId: string | null; filename: string; status: string; submittedAt: string };
type Detail = {
  project: {
    _id: string; title: string; location: string; description: string; status: string; tradesRequired: string[];
    bidDueDate: string | null; siteVisit: string; announcement: string; updatedAt: string;
  };
  updates: { _id: string; title: string; description: string; images: string[]; publishedAt: string }[];
  documents: { _id: string; title: string; category: string; filename: string; size: number; createdAt: string; storageId: string }[];
  myBid: MyBid | null;
  acceptingBids: boolean;
};

const DOC_ACCEPT = ".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png";

export default function PortalTenderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApi<Detail>(`/api/portal/projects/${id}`);

  if (loading && !data) return <SkeletonRows rows={8} />;
  if (error || !data) return <EmptyState title="Tender not found" message="This tender is not available on your account." action={<Link href="/portal/projects" className="btn-navy !py-2">Back to tenders</Link>} />;
  const { project: p, updates, documents, myBid } = data;
  const closed = !data.acceptingBids;

  return (
    <>
      <Link href="/portal/projects" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <ArrowLeft className="size-4" /> All tenders
      </Link>

      <section className="relative mb-6 overflow-hidden rounded-xl bg-navy-deep p-6 text-white shadow-lift sm:p-8">
        <div aria-hidden className="absolute -right-20 top-0 h-full w-1/2 skew-x-[-18deg] bg-white/[0.04]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge>{p.status}</Badge>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{p.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {p.location || "Location TBA"}
              </span>
              {p.tradesRequired.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <HardHat className="size-4" /> {p.tradesRequired.join(", ")}
                </span>
              )}
            </p>
          </div>
          <div className="rounded-lg bg-white/10 px-5 py-4">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-slate-300">
              <CalendarClock className="size-4" /> Bids close
            </p>
            <p className="mt-1 font-display text-xl font-extrabold">{p.bidDueDate ? formatDateTime(p.bidDueDate) : "To be announced"}</p>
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
          <Panel title="Scope of Work">
            {p.description ? <p className="whitespace-pre-line text-sm leading-relaxed text-ink/85">{p.description}</p> : <p className="text-sm text-muted">See the tender documents for the full scope.</p>}
            {p.siteVisit && (
              <p className="mt-4 rounded-md bg-mist px-4 py-3 text-sm text-ink">
                <span className="font-semibold">Site visit: </span>
                {p.siteVisit}
              </p>
            )}
          </Panel>

          <Panel title="Tender Documents" bodyClass="p-0">
            {documents.length === 0 ? (
              <p className="p-5 text-sm text-muted">No documents have been posted for this tender yet.</p>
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

          {updates.length > 0 && (
            <Panel title="Addenda & Updates">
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
                          <a key={img} href={`/api/private-files/${img}`} target="_blank" className="relative block aspect-square overflow-hidden rounded-md bg-mist">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/api/private-files/${img}`} alt={`${u.title} photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
                          </a>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <BidPanel tenderId={p._id} myBid={myBid} closed={closed} onSaved={reload} />
          <Panel title="Questions?">
            <p className="text-sm text-muted">Ask MMD Construction a question about this tender. Questions and answers are shared with all bidders; your company name is not shown to other trades.</p>
            <Link href={`/portal/messages?project=${p._id}`} className="btn-outline mt-4 w-full !py-2.5">
              <MessageSquare className="size-4" /> Tender Q&amp;A
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}

function BidPanel({ tenderId, myBid, closed, onSaved }: { tenderId: string; myBid: MyBid | null; closed: boolean; onSaved: () => void }) {
  const locked = Boolean(myBid && !["Submitted", "Under Review"].includes(myBid.status));
  const [editing, setEditing] = useState(!myBid);
  const [amount, setAmount] = useState(myBid ? String(myBid.amount) : "");
  const [notes, setNotes] = useState(myBid?.notes ?? "");
  const [file, setFile] = useState<{ id: string | null; name: string }>({ id: myBid?.fileId ?? null, name: myBid?.filename ?? "" });
  const [progress, setProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-sync the form after the bid is reloaded from the server
    setEditing(!myBid);
  }, [myBid]);

  async function attach(f: File | undefined) {
    if (!f) return;
    try {
      setProgress(0);
      const fid = await uploadPrivateFile(f, tenderId, "document", setProgress, "/api/portal/files");
      setFile({ id: fid, name: f.name });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProgress(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/portal/bids", { body: { projectId: tenderId, amount: Number(amount.replace(/[^0-9.]/g, "")), notes, fileId: file.id } });
      toast.success(myBid ? "Your bid has been updated" : "Your bid has been submitted");
      onSaved();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (myBid && !editing) {
    return (
      <Panel title="Your Bid">
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl font-extrabold text-navy-deep">{formatMoney(myBid.amount)}</p>
          <Badge>{myBid.status}</Badge>
        </div>
        <p className="mt-1 text-xs text-muted">Submitted {formatDateTime(myBid.submittedAt)}</p>
        {myBid.notes && <p className="mt-3 whitespace-pre-line text-sm text-ink/80">{myBid.notes}</p>}
        {myBid.fileId && (
          <a href={`/api/private-files/${myBid.fileId}?download=1`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline">
            <Paperclip className="size-4" /> {myBid.filename || "Bid attachment"}
          </a>
        )}
        {!closed && !locked && (
          <button className="btn-outline mt-5 w-full !py-2.5" onClick={() => setEditing(true)}>
            Revise bid
          </button>
        )}
      </Panel>
    );
  }

  if (closed) {
    return (
      <Panel title="Submit a Bid">
        <p className="text-sm text-muted">This tender is not accepting bids.</p>
      </Panel>
    );
  }

  return (
    <Panel title={myBid ? "Revise Your Bid" : "Submit a Bid"}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label="Bid amount (CAD, before HST)" htmlFor="bid-amount">
          <input id="bid-amount" inputMode="decimal" className="field" placeholder="e.g. 48500" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </FormField>
        <FormField label="Notes, inclusions & exclusions" htmlFor="bid-notes">
          <textarea id="bid-notes" rows={5} className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Scope included, exclusions, schedule, validity period..." />
        </FormField>
        <div>
          <p className="field-label">Quote / bid form (optional)</p>
          {file.id ? (
            <p className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm">
              <Paperclip className="size-4 text-navy" /> <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <button type="button" aria-label="Remove attachment" className="text-brand-red" onClick={() => setFile({ id: null, name: "" })}>
                <X className="size-4" />
              </button>
            </p>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-line px-3 py-4 text-sm text-muted hover:border-navy hover:text-navy">
              {progress !== null ? `Uploading ${progress}%` : (<><Paperclip className="size-4" /> Attach PDF, Word, or Excel (max 25 MB)</>)}
              <input type="file" accept={DOC_ACCEPT} className="sr-only" disabled={progress !== null} onChange={(e) => attach(e.target.files?.[0])} />
            </label>
          )}
        </div>
        <p className="text-xs text-muted">Your bid is confidential and visible only to MMD Construction. You can revise it until bids close.</p>
        <div className="flex gap-2">
          {myBid && (
            <button type="button" className="btn-outline flex-1 !py-2.5" onClick={() => setEditing(false)}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn-red flex-1 !py-2.5" disabled={saving || progress !== null || !amount.trim()}>
            {saving ? <Spinner /> : <Send className="size-4" />} {myBid ? "Update Bid" : "Submit Bid"}
          </button>
        </div>
      </form>
    </Panel>
  );
}
