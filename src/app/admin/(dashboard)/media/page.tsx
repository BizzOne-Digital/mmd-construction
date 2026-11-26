"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Trash2 } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, PageHeader, Pagination, Panel, SkeletonRows, useConfirm } from "@/components/ui/kit";
import { LocalImageField } from "@/components/admin/LocalImageField";
import { SafeImage } from "@/components/shared/SafeImage";
import { formatBytes, formatDate } from "@/lib/utils";

type Item = { _id: string; url: string; folder: string; filename: string; originalName: string; size: number; createdAt: string; inUse: boolean };
type Res = { items: Item[]; total: number; page: number; pages: number };
const FOLDERS = ["", "pages", "projects", "gallery", "misc"];

export default function MediaAdmin() {
  const [folder, setFolder] = useState("");
  const [page, setPage] = useState(1);
  const [uploadFolder, setUploadFolder] = useState<"misc" | "pages" | "projects" | "gallery">("misc");
  const { data, loading, reload } = useApi<Res>(`/api/admin/media?page=${page}&folder=${folder}`);
  const confirm = useConfirm();

  async function remove(i: Item) {
    if (!(await confirm({ title: "Delete image?", message: "This image will be permanently deleted.", confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/media?id=${i._id}`, { method: "DELETE" });
      toast.success("Image deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader title="Media Library" description="Public website images stored securely in the database. Images in use cannot be deleted." />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Panel title="Upload Image">
          <label className="field-label" htmlFor="up-folder">
            Folder
          </label>
          <select id="up-folder" className="field mb-4" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value as typeof uploadFolder)}>
            {FOLDERS.filter(Boolean).map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <LocalImageField key={data?.total} folder={uploadFolder} value="" onChange={(url) => url && (navigator.clipboard?.writeText(url).catch(() => undefined), reload())} hint="The URL is copied to your clipboard after upload." />
        </Panel>
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {FOLDERS.map((f) => (
              <button
                key={f || "all"}
                onClick={() => {
                  setFolder(f);
                  setPage(1);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${folder === f ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-navy"}`}
              >
                {f || "All"}
              </button>
            ))}
          </div>
          {loading && !data ? (
            <SkeletonRows />
          ) : !data?.items.length ? (
            <EmptyState title="No images uploaded" message="Images uploaded through any admin form appear here." />
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {data.items.map((i) => (
                  <li key={i._id} className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
                    <div className="relative aspect-[4/3] bg-mist">
                      <SafeImage src={i.url} alt={i.originalName} fill sizes="240px" className="object-cover" />
                      <div className="absolute left-2 top-2">{i.inUse ? <Badge tone="Active">In use</Badge> : <Badge tone="Draft">Unused</Badge>}</div>
                    </div>
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold text-ink" title={i.originalName}>
                        {i.originalName || i.filename}
                      </p>
                      <p className="text-[11px] text-muted">
                        {i.folder} · {formatBytes(i.size)} · {formatDate(i.createdAt)}
                      </p>
                      <div className="mt-2 flex gap-1">
                        <button
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-navy hover:bg-mist"
                          onClick={() => navigator.clipboard.writeText(i.url).then(() => toast.success("URL copied"))}
                        >
                          <Copy className="size-3.5" /> Copy URL
                        </button>
                        {!i.inUse && (
                          <button aria-label="Delete image" className="ml-auto rounded p-1 text-brand-red hover:bg-red-50" onClick={() => remove(i)}>
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination page={data.page} pages={data.pages} onChange={setPage} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
