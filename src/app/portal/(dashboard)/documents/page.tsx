"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { EmptyState, PageHeader, SkeletonRows } from "@/components/ui/kit";
import { DOC_CATEGORIES } from "@/config/site";
import { formatBytes, formatDate } from "@/lib/utils";

type Doc = { _id: string; title: string; category: string; filename: string; size: number; createdAt: string; storageId: string; projectId: { _id: string; title: string } };

export default function PortalDocuments() {
  const [category, setCategory] = useState("");
  const { data, loading } = useApi<Doc[]>(`/api/portal/documents?category=${encodeURIComponent(category)}`);
  return (
    <>
      <PageHeader title="Tender Documents" description="Drawings, specifications, scopes of work, and addenda for the tenders available to you." />
      <div className="mb-4 flex flex-wrap gap-2">
        {["", ...DOC_CATEGORIES].map((c) => (
          <button key={c || "all"} onClick={() => setCategory(c)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${category === c ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-navy"}`}>
            {c || "All"}
          </button>
        ))}
      </div>
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No documents" message="Tender documents posted by MMD Construction will appear here." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white shadow-card">
          {data.map((d) => (
            <li key={d._id} className="flex items-center gap-4 px-5 py-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-mist text-navy">
                <FileText className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{d.title}</p>
                <p className="truncate text-xs text-muted">
                  {d.projectId?.title} · {d.category} · {formatBytes(d.size)} · {formatDate(d.createdAt)}
                </p>
              </div>
              <a href={`/api/private-files/${d.storageId}?download=1`} className="btn-outline !px-3 !py-2" aria-label={`Download ${d.title}`}>
                <Download className="size-4" /> <span className="hidden sm:inline">Download</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
