"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, FileText, Trash2 } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { EmptyState, PageHeader, Pagination, Panel, SkeletonRows, useConfirm } from "@/components/ui/kit";
import { DocumentUploader } from "@/components/admin/DocumentUploader";
import { DOC_CATEGORIES } from "@/config/site";
import { formatBytes, formatDate } from "@/lib/utils";

type Doc = { _id: string; title: string; category: string; filename: string; size: number; createdAt: string; storageId: string; projectId: { _id: string; title: string } | null };
type Res = { items: Doc[]; total: number; page: number; pages: number };

export default function DocumentsAdmin() {
  const projects = useApi<{ _id: string; title: string }[]>("/api/admin/customer-projects?all=1");
  const [projectId, setProjectId] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useApi<Res>(`/api/admin/documents?projectId=${projectId}&category=${encodeURIComponent(category)}&page=${page}`);
  const confirm = useConfirm();

  async function remove(d: Doc) {
    if (!(await confirm({ title: "Delete document?", message: `"${d.title}" will be permanently deleted and customers will lose access.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/documents/${d._id}`, { method: "DELETE" });
      toast.success("Document deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader title="Project Documents" description="Private documents are only downloadable by administrators and customers assigned to the project." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Panel title="Upload Document">
          <DocumentUploader projects={projects.data ?? []} onUploaded={reload} />
        </Panel>
        <div>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <select aria-label="Filter by project" className="field" value={projectId} onChange={(e) => (setProjectId(e.target.value), setPage(1))}>
              <option value="">All projects</option>
              {(projects.data ?? []).map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
            <select aria-label="Filter by category" className="field" value={category} onChange={(e) => (setCategory(e.target.value), setPage(1))}>
              <option value="">All categories</option>
              {DOC_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          {loading && !data ? (
            <SkeletonRows />
          ) : !data?.items.length ? (
            <EmptyState title="No documents" message="Upload plans, schedules, reports, and contracts for your customers." />
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white shadow-card">
              {data.items.map((d) => (
                <li key={d._id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-mist text-navy">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{d.title}</p>
                    <p className="truncate text-xs text-muted">
                      {d.projectId?.title ?? "—"} · {d.category} · {formatBytes(d.size)} · {formatDate(d.createdAt)}
                    </p>
                  </div>
                  <a href={`/api/private-files/${d.storageId}?download=1`} className="rounded p-2 text-navy hover:bg-mist" aria-label={`Download ${d.title}`}>
                    <Download className="size-4" />
                  </a>
                  <button className="rounded p-2 text-brand-red hover:bg-red-50" aria-label={`Delete ${d.title}`} onClick={() => remove(d)}>
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
        </div>
      </div>
    </>
  );
}
