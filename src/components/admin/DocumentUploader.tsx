"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp } from "lucide-react";
import { api } from "@/lib/client-api";
import { uploadPrivateFile } from "@/lib/client-upload";
import { FormField, Spinner } from "@/components/ui/kit";
import { DOC_CATEGORIES } from "@/config/site";
import { formatBytes } from "@/lib/utils";

const ACCEPT = ".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.dwg,.jpg,.jpeg,.png,.webp";

/** Uploads a private project document in chunks (works within serverless body limits, up to 25 MB). */
export function DocumentUploader({ projectId, onUploaded, projects }: { projectId?: string; onUploaded: () => void; projects?: { _id: string; title: string }[] }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(DOC_CATEGORIES[0]);
  const [target, setTarget] = useState(projectId ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function submit() {
    if (!file || !target) return;
    if (file.size > 25 * 1024 * 1024) return toast.error("Documents must be 25 MB or smaller.");
    try {
      setProgress(0);
      const fileId = await uploadPrivateFile(file, target, "document", setProgress);
      await api("/api/admin/documents", { body: { projectId: target, fileId, title: title.trim() || file.name, category } });
      toast.success("Document uploaded", { description: "Trades who can see this tender can now download it." });
      setFile(null);
      setTitle("");
      if (input.current) input.current.value = "";
      onUploaded();
    } catch (e) {
      toast.error("Upload failed", { description: (e as Error).message });
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="space-y-4">
      {projects && (
        <FormField label="Project" htmlFor="doc-project">
          <select id="doc-project" className="field" value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Select a tender</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
        </FormField>
      )}
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-mist px-4 py-8 text-center text-muted hover:border-navy hover:text-navy">
        <FileUp className="size-7" />
        <span className="text-sm font-semibold">{file ? file.name : "Choose a file"}</span>
        <span className="text-xs">{file ? formatBytes(file.size) : "PDF, Office, CAD, images, ZIP · up to 25 MB"}</span>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            setFile(f);
            if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ""));
          }}
        />
      </label>
      <FormField label="Document title" htmlFor="doc-title">
        <input id="doc-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
      </FormField>
      <FormField label="Category" htmlFor="doc-cat">
        <select id="doc-cat" className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
          {DOC_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </FormField>
      {progress !== null && (
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-navy transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      )}
      <button className="btn-red w-full !py-2.5" disabled={!file || !target || progress !== null} onClick={submit}>
        {progress !== null && <Spinner />} Upload Document
      </button>
    </div>
  );
}
