"use client";

import { api, ClientApiError } from "./client-api";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
/** Keeps each upload request below Vercel's ~4.5 MB serverless body limit. */
const SAFE_REQUEST_BYTES = 3.8 * 1024 * 1024;
const MAX_LOGICAL_BYTES = 8 * 1024 * 1024;

/**
 * Compresses large images in the browser (canvas -> WebP) so supported files never fail on serverless body limits.
 * GIFs are kept as-is to preserve animation (they must already be under the request limit).
 */
export async function prepareImage(file: File): Promise<File> {
  if (!ALLOWED.includes(file.type)) throw new ClientApiError("Only JPEG, PNG, WebP, or GIF images are allowed.", 415);
  if (file.size > 25 * 1024 * 1024) throw new ClientApiError("Image is too large (25 MB maximum before compression).", 413);
  if (file.size <= SAFE_REQUEST_BYTES) return file;
  if (file.type === "image/gif") throw new ClientApiError("GIF images must be under 3.8 MB.", 413);

  const bitmap = await createImageBitmap(file);
  let maxDim = 2560;
  let quality = 0.85;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
    if (blob && blob.size <= SAFE_REQUEST_BYTES && blob.size <= MAX_LOGICAL_BYTES) {
      bitmap.close();
      return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
    }
    maxDim = Math.round(maxDim * 0.8);
    quality = Math.max(0.6, quality - 0.07);
  }
  bitmap.close();
  throw new ClientApiError("Unable to compress this image enough. Please use a smaller image.", 413);
}

export type UploadResult = { success: true; url: string; filename: string; size: number; folder: string };

/** Public image upload: POST FormData { file, folder } to /api/upload, with progress. */
export function uploadImage(file: File, folder: string, onProgress?: (pct: number) => void): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.setRequestHeader("x-mmd-csrf", "1");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let json: { success?: boolean; error?: string } & Partial<UploadResult> = {};
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && json.success) resolve(json as UploadResult);
      else reject(new ClientApiError(json.error || (xhr.status === 413 ? "File is too large." : "Upload failed."), xhr.status));
    };
    xhr.onerror = () => reject(new ClientApiError("Network error during upload.", 0));
    xhr.send(form);
  });
}

/** Chunked private upload for project photos and documents. Returns the PrivateFile id. */
export async function uploadPrivateFile(
  file: File,
  projectId: string,
  kind: "image" | "document",
  onProgress?: (pct: number) => void,
  base: "/api/admin/files" | "/api/portal/files" = "/api/admin/files",
): Promise<string> {
  const toSend = kind === "image" ? await prepareImage(file) : file;
  const mimeType = toSend.type || "application/octet-stream";
  const init = await api<{ id: string; chunkSize: number; chunkCount: number }>(base, {
    body: { projectId, kind, filename: toSend.name, mimeType, size: toSend.size },
  });
  try {
    for (let n = 0; n < init.chunkCount; n++) {
      const chunk = toSend.slice(n * init.chunkSize, Math.min(toSend.size, (n + 1) * init.chunkSize));
      await api(`${base}/${init.id}?n=${n}`, { method: "PUT", raw: chunk, headers: { "Content-Type": "application/octet-stream" } });
      onProgress?.(Math.round(((n + 1) / init.chunkCount) * 100));
    }
  } catch (e) {
    await api(`${base}/${init.id}`, { method: "DELETE" }).catch(() => undefined);
    throw e;
  }
  return init.id;
}
