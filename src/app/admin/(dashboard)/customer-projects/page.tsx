"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { Calendar, MapPin, Plus } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, FormField, Modal, PageHeader, Pagination, Progress, SearchInput, SkeletonRows, Spinner } from "@/components/ui/kit";
import { PROJECT_STATUSES } from "@/config/site";
import { formatDate } from "@/lib/utils";

type Row = {
  _id: string; title: string; location: string; status: string; progress: number; startDate: string | null; estimatedCompletionDate: string | null;
  customerIds: { _id: string; name: string; companyName?: string }[]; updatedAt: string;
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
  const [form, setForm] = useState({ title: "", location: "", status: "Planning" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- open the create dialog when deep-linked with ?new=1
    if (params.get("new") === "1") setCreating(true);
  }, [params]);

  async function create() {
    setSaving(true);
    try {
      const res = await api<{ id: string }>("/api/admin/customer-projects", { body: { ...form, progress: 0 } });
      toast.success("Project created");
      router.push(`/admin/customer-projects/${res.id}`);
    } catch (e) {
      toast.error((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Customer Projects"
        description="Private projects visible only to assigned customers in the Customer Portal."
        actions={
          <button className="btn-red !py-2" onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New Project
          </button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={(v) => (setQ(v), setPage(1))} placeholder="Search projects..." />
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
        <EmptyState title={archived ? "No archived projects" : "No customer projects"} message="Create a project, assign customers, and publish progress updates." />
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
                <div className="mt-4 flex items-center gap-3">
                  <Progress value={p.progress} />
                  <span className="text-sm font-bold text-navy">{p.progress}%</span>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                  <Calendar className="size-3.5" /> {formatDate(p.startDate)} → {formatDate(p.estimatedCompletionDate)}
                </p>
                <p className="mt-2 truncate text-xs text-muted">Customers: {p.customerIds.map((c) => c.name).join(", ") || "None assigned"}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New Customer Project"
        description="You can add customers, milestones, and dates on the next screen."
        footer={
          <>
            <button className="btn-outline !py-2" onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button className="btn-red !py-2" disabled={saving || form.title.trim().length < 2} onClick={create}>
              {saving && <Spinner />} Create Project
            </button>
          </>
        }
      >
        <div className="grid gap-4">
          <FormField label="Project name" htmlFor="np-title">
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
