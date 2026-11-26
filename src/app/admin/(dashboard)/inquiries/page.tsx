"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Download, Mail, Phone, Trash2 } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, Modal, PageHeader, Pagination, SearchInput, SkeletonRows, Spinner, useConfirm } from "@/components/ui/kit";
import { INQUIRY_STATUSES, PROJECT_TYPES, REQUIRED_SERVICES } from "@/config/site";
import { formatDate, formatDateTime, telHref } from "@/lib/utils";

type Inquiry = {
  _id: string; fullName: string; companyName: string; email: string; phone: string; projectType: string; requiredService: string; projectLocation: string;
  estimatedBudget: string; expectedStartDate: string | null; description: string; status: string; followUpDate: string | null; createdAt: string;
  internalNotes?: { _id: string; body: string; authorName: string; createdAt: string }[];
};
type Res = { items: Inquiry[]; total: number; page: number; pages: number; counts: Record<string, number> };

export default function Page() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <InquiriesAdmin />
    </Suspense>
  );
}

function InquiriesAdmin() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [type, setType] = useState("");
  const [service, setService] = useState("");
  const [page, setPage] = useState(1);
  const qs = new URLSearchParams({ q, status, projectType: type, service, page: String(page) }).toString();
  const { data, loading, reload } = useApi<Res>(`/api/admin/inquiries?${qs}`);
  const openId = params.get("id");

  const setOpen = (id: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (id) sp.set("id", id);
    else sp.delete("id");
    router.replace(`/admin/inquiries?${sp.toString()}`, { scroll: false });
  };

  const exportUrl = `/api/admin/inquiries?${new URLSearchParams({ q, status, projectType: type, service, format: "csv" })}`;

  return (
    <>
      <PageHeader
        title="Quote Inquiries"
        description={`${data?.total ?? 0} inquiries match the current filters.`}
        actions={
          <a href={exportUrl} className="btn-outline !py-2">
            <Download className="size-4" /> Export CSV
          </a>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {["", ...INQUIRY_STATUSES].map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${status === s ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-navy"}`}
          >
            {s || "All"} {s && data?.counts?.[s] !== undefined && <span className="ml-1 opacity-70">{data.counts[s]}</span>}
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={q} onChange={(v) => (setQ(v), setPage(1))} placeholder="Search name, company, email..." />
        <select aria-label="Filter by project type" className="field sm:w-48" value={type} onChange={(e) => (setType(e.target.value), setPage(1))}>
          <option value="">All project types</option>
          {PROJECT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select aria-label="Filter by service" className="field sm:w-52" value={service} onChange={(e) => (setService(e.target.value), setPage(1))}>
          <option value="">All services</option>
          {REQUIRED_SERVICES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>

      {loading && !data ? (
        <SkeletonRows rows={8} />
      ) : !data?.items.length ? (
        <EmptyState title="No inquiries found" message="Try adjusting your filters." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Project</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                  <th className="px-4 py-3 font-semibold">Follow-up</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((i) => (
                  <tr key={i._id} onClick={() => setOpen(i._id)} className="cursor-pointer hover:bg-mist/70">
                    <td className="px-4 py-3">
                      <button className="text-left font-semibold text-navy-deep hover:underline" onClick={() => setOpen(i._id)}>
                        {i.fullName}
                      </button>
                      <p className="text-xs text-muted">{i.companyName || i.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {i.projectType}
                      <p className="text-xs text-muted">{i.requiredService}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{i.projectLocation}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(i.createdAt)}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(i.followUpDate)}</td>
                    <td className="px-4 py-3">
                      <Badge>{i.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      {openId && <InquiryDetail id={openId} onClose={() => setOpen(null)} onChanged={reload} />}
    </>
  );
}

function InquiryDetail({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const { data, loading, setData } = useApi<Inquiry>(`/api/admin/inquiries/${id}`);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();

  async function patch(body: Record<string, unknown>, msg: string) {
    setBusy(true);
    try {
      const updated = await api<Inquiry>(`/api/admin/inquiries/${id}`, { method: "PATCH", body });
      setData(updated);
      toast.success(msg);
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!(await confirm({ title: "Delete inquiry?", message: "This inquiry and its notes will be permanently deleted.", confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/inquiries/${id}`, { method: "DELETE" });
      toast.success("Inquiry deleted");
      onChanged();
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <Modal open onClose={onClose} title={data ? data.fullName : "Inquiry"} description={data ? `Received ${formatDateTime(data.createdAt)}` : undefined} size="lg">
      {loading || !data ? (
        <SkeletonRows rows={6} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${data.email}`} className="btn-navy !py-2">
              <Mail className="size-4" /> Email
            </a>
            <a href={telHref(data.phone)} className="btn-outline !py-2">
              <Phone className="size-4" /> {data.phone}
            </a>
            <button onClick={remove} className="btn-outline ml-auto !py-2 text-brand-red">
              <Trash2 className="size-4" /> Delete
            </button>
          </div>
          <dl className="grid gap-x-6 gap-y-3 rounded-lg bg-mist p-4 text-sm sm:grid-cols-2">
            {[
              ["Company", data.companyName || "—"],
              ["Email", data.email],
              ["Project type", data.projectType],
              ["Service", data.requiredService],
              ["Location", data.projectLocation],
              ["Budget", data.estimatedBudget || "—"],
              ["Expected start", formatDate(data.expectedStartDate)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</dt>
                <dd className="break-words text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="font-display font-bold text-navy-deep">Project description</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">{data.description}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="inq-status">
                Status
              </label>
              <select id="inq-status" className="field" value={data.status} disabled={busy} onChange={(e) => patch({ status: e.target.value }, `Status set to ${e.target.value}`)}>
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="inq-follow">
                Follow-up date
              </label>
              <input
                id="inq-follow"
                type="date"
                className="field"
                disabled={busy}
                defaultValue={data.followUpDate?.slice(0, 10) ?? ""}
                onChange={(e) => patch({ followUpDate: e.target.value || null }, "Follow-up date updated")}
              />
            </div>
          </div>
          <div>
            <h3 className="font-display font-bold text-navy-deep">Internal notes</h3>
            <p className="text-xs text-muted">Visible to administrators only.</p>
            <ul className="mt-3 space-y-2">
              {(data.internalNotes ?? []).map((n) => (
                <li key={n._id} className="rounded-md border border-line bg-white p-3 text-sm">
                  <p className="whitespace-pre-line text-ink">{n.body}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {n.authorName} · {formatDateTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (note.trim()) patch({ note: note.trim() }, "Note added").then(() => setNote(""));
              }}
            >
              <textarea aria-label="New internal note" rows={2} className="field" placeholder="Add an internal note..." value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn-navy !py-2 sm:self-end" disabled={busy || !note.trim()}>
                {busy && <Spinner />} Add note
              </button>
            </form>
          </div>
        </div>
      )}
    </Modal>
  );
}
