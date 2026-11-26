"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { IMAGE_ACCEPT, prepareImage, uploadImage } from "@/lib/client-upload";
import { cn } from "@/lib/utils";

type Folder = "products" | "gallery" | "pages" | "misc" | "projects";

/**
 * Reusable admin image field: drag & drop, preview, replace, remove, progress, toasts.
 * onChange receives the saved image URL ("/api/uploads/<folder>/<filename>") or "" when removed.
 * Old images are only deleted server-side after the parent record is saved and nothing references them.
 */
export function LocalImageField({
  value,
  onChange,
  folder,
  label,
  hint,
  aspect = "aspect-[16/9]",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: Folder;
  label?: string;
  hint?: string;
  aspect?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  async function handle(file: File | undefined) {
    if (!file) return;
    const local = URL.createObjectURL(file);
    setPreview(local);
    setProgress(0);
    try {
      const prepared = await prepareImage(file);
      const res = await uploadImage(prepared, folder, setProgress);
      onChange(res.url);
      toast.success("Image uploaded", { description: "Remember to save your changes." });
    } catch (e) {
      toast.error("Upload failed", { description: (e as Error).message });
    } finally {
      setProgress(null);
      setPreview(null);
      URL.revokeObjectURL(local);
      if (input.current) input.current.value = "";
    }
  }

  const shown = preview ?? value;
  const busy = progress !== null;

  return (
    <div>
      {label && <p className="field-label">{label}</p>}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-lg border-2 border-dashed bg-mist transition-colors",
          drag ? "border-navy bg-navy/5" : "border-line",
          aspect,
        )}
      >
        {shown ? (
          <>
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="New image preview" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <SafeImage src={shown} alt="Current image" fill sizes="480px" className="object-cover" />
            )}
            {!busy && (
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-black/60 to-transparent p-3">
                <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow hover:bg-mist">
                  <RefreshCw className="size-3.5" /> Replace
                </button>
                <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-brand-red shadow hover:bg-red-50">
                  <Trash2 className="size-3.5" /> Remove
                </button>
              </div>
            )}
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-muted hover:text-navy">
            <UploadCloud className="size-8" />
            <span className="text-sm font-semibold">Drag & drop or click to upload</span>
            <span className="text-xs">JPEG, PNG, WebP or GIF · up to 8 MB</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80 backdrop-blur-[1px]">
            <ImagePlus className="size-6 animate-pulse text-navy" />
            <div className="h-2 w-2/3 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-navy transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs font-semibold text-navy">Uploading {progress}%</span>
          </div>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      <input ref={input} type="file" accept={IMAGE_ACCEPT} className="sr-only" tabIndex={-1} onChange={(e) => handle(e.target.files?.[0])} aria-label={label ?? "Upload image"} />
    </div>
  );
}
