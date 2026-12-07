"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarClock, Gavel, MapPin, Plus } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, FormField, Modal, PageHeader, Pagination, SearchInput, SkeletonRows, Spinner } from "@/components/ui/kit";
import { PROJECT_STATUSES } from "@/config/site";
import { formatDateTime } from "@/lib/utils";

type Row = {
  _id: string; title: string; location: string; status: string; tradesRequired: string[]; bidDueDate: string | null; openToAllTrades: boolean;
  customerIds: { _id: string; name: string; companyName?: string }[]; updatedAt: string; bidCount: number;
};
type Res = { items: Row[]; total: number; page: number; pages: number };

export default function Page() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <CustomerProjectsAdmin />
    </Suspense>
  );
}

function CustomerProjectsAdmin() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const { data, loading } = useApi<Res>(`/api/admin/customer-projects?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}&archived=${archived ? 1 : 0}&page=${page}`);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: "", location: "", status: "Draft" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- open the create dialog when deep-linked with ?new=1
    if (params.get("new") === "1") setCreating(true);
  }, [params]);

  async function create() {
    setSaving(true);
    try {
      const res = await api<{ id: string }>("/api/admin/customer-projects", { body: form });
      toast.success("Tender created");
      router.push(`/admin/customer-projects/${res.id}`);
    } catch (e) {
      toast.error((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Tenders & Bids"
        description="Post projects for trades to bid on, share tender documents, and compare submitted bids."
        actions={
          <button className="btn-red !py-2" onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New Tender
          </button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={(v) => (setQ(v), setPage(1))} placeholder="Search tenders..." />
        <select aria-label="Filter by status" className="field sm:w-52" value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))}>
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input type="checkbox" className="accent-navy" checked={archived} onChange={(e) => (setArchived(e.target.checked), setPage(1))} /> Show archived
        </label>
      </div>

      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.items.length ? (
        <EmptyState title={archived ? "No archived tenders" : "No tenders yet"} message="Create a tender, upload drawings and specifications, then open it for bids." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((p) => (
            <li key={p._id}>
              <Link href={`/admin/customer-projects/${p._id}`} className="block h-full rounded-lg border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display font-bold text-navy-deep">{p.title}</h3>
                  <Badge>{p.status}</Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <MapPin className="size-3.5" /> {p.location || "—"}
                </p>
                {p.tradesRequired.length > 0 && <p className="mt-1 line-clamp-1 text-xs text-muted">{p.tradesRequired.join(", ")}</p>}
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                  <CalendarClock className="size-3.5" /> Closes {p.bidDueDate ? formatDateTime(p.bidDueDate) : "not set"}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
                  <span className="text-muted">{p.openToAllTrades ? "Open to all trades" : `${p.customerIds.length} invited trade(s)`}</span>
                  <span className="flex items-center gap-1 font-bold text-navy">
                    <Gavel className="size-3.5" /> {p.bidCount} bid{p.bidCount === 1 ? "" : "s"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New Tender"
        description="Add the scope, trades, closing date, and documents on the next screen. Tenders start as Draft (hidden from trades)."
        footer={
          <>
            <button className="btn-outline !py-2" onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button className="btn-red !py-2" disabled={saving || form.title.trim().length < 2} onClick={create}>
              {saving && <Spinner />} Create Tender
            </button>
          </>
        }
      >
        <div className="grid gap-4">
          <FormField label="Tender / project name" htmlFor="np-title">
            <input id="np-title" className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Location" htmlFor="np-loc">
            <input id="np-loc" className="field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </FormField>
          <FormField label="Status" htmlFor="np-status">
            <select id="np-status" className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {PROJECT_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </FormField>
        </div>
      </Modal>
    </>
  );
}
