import "server-only";
import { randomBytes } from "node:crypto";
import { UPLOAD_FOLDERS } from "@/models";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024;
/** Kept below Vercel's ~4.5 MB request body limit. */
export const CHUNK_BYTES = 3 * 1024 * 1024;

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const DOCUMENT_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "text/plain": "txt",
  "text/csv": "csv",
  "application/zip": "zip",
  "image/vnd.dwg": "dwg",
  "application/acad": "dwg",
  "application/octet-stream": "bin",
};

export function isUploadFolder(folder: string): folder is (typeof UPLOAD_FOLDERS)[number] {
  return (UPLOAD_FOLDERS as readonly string[]).includes(folder);
}

/** Detects the real image type from magic bytes. Returns null if not a supported image. */
export function sniffImage(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  const gif = buf.toString("ascii", 0, 6);
  if (gif === "GIF87a" || gif === "GIF89a") return "image/gif";
  return null;
}

/** Lightweight signature check for documents to reject disguised executables / scripts. */
export function documentSignatureOk(first: Buffer, mime: string): boolean {
  const head = first.toString("latin1", 0, 8);
  if (head.startsWith("MZ") || head.startsWith("\x7fELF") || head.startsWith("#!")) return false;
  if (mime === "application/pdf") return head.startsWith("%PDF");
  if (mime.startsWith("image/")) return sniffImage(first) === mime;
  if (mime.includes("openxmlformats") || mime === "application/zip") return head.startsWith("PK");
  if (mime === "application/msword" || mime === "application/vnd.ms-excel") return first.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]));
  return true;
}

export function generateFilename(ext: string) {
  return `${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`;
}

export const FILENAME_RE = /^\d{13}-[a-f0-9]{16}\.(jpg|png|webp|gif)$/;

export function sanitizeDownloadName(name: string) {
  return name.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "file";
}

/** Extracts all /api/uploads/... URLs referenced anywhere inside a value (deep). */
export function collectUploadUrls(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === "string") {
    const m = value.match(/\/api\/uploads\/[a-z]+\/[\w.-]+/g);
    m?.forEach((u) => out.add(u));
  } else if (Array.isArray(value)) value.forEach((v) => collectUploadUrls(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectUploadUrls(v, out));
  return out;
}
