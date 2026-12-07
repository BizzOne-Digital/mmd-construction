import "server-only";
import { ApiError } from "./api";
import { CHUNK_BYTES, DOCUMENT_TYPES, IMAGE_TYPES, MAX_DOCUMENT_BYTES, MAX_IMAGE_BYTES, documentSignatureOk, sniffImage } from "./uploads";
import { FileChunk, PrivateFile } from "@/models";

type FileRow = { _id: unknown; kind: string; mimeType: string; size: number; chunkCount: number; complete: boolean; uploadedBy?: unknown };

/** Creates a chunked private upload record after validating type and size. */
export async function initPrivateUpload(input: { projectId: string; kind: "image" | "document"; filename: string; mimeType: string; size: number }, userId: string, isBidFile = false) {
  const allowed = input.kind === "image" ? IMAGE_TYPES : DOCUMENT_TYPES;
  const max = input.kind === "image" ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;
  if (!allowed[input.mimeType]) throw new ApiError(415, "This file type is not allowed.");
  if (input.size > max) throw new ApiError(413, `File must be ${Math.round(max / 1024 / 1024)} MB or smaller.`);

  // Opportunistic cleanup of abandoned uploads (older than 24h and never completed).
  const stale = await PrivateFile.find({ complete: false, createdAt: { $lt: new Date(Date.now() - 86400000) } }).select("_id").limit(50).lean();
  if (stale.length) {
    const ids = stale.map((s) => s._id);
    await FileChunk.deleteMany({ fileId: { $in: ids } });
    await PrivateFile.deleteMany({ _id: { $in: ids } });
  }
  const chunkCount = Math.max(1, Math.ceil(input.size / CHUNK_BYTES));
  const file = await PrivateFile.create({ ...input, chunkCount, uploadedBy: userId, isBidFile });
  return { id: String(file._id), chunkSize: CHUNK_BYTES, chunkCount };
}

/** Stores one chunk. When ownerId is given, only that user's upload may be written. */
export async function receiveChunk(req: Request, id: string, ownerId?: string) {
  const n = Number(new URL(req.url).searchParams.get("n"));
  const file = await PrivateFile.findById(id).lean<FileRow>();
  if (!file || (ownerId && String(file.uploadedBy) !== ownerId)) throw new ApiError(404, "Upload not found.");
  if (file.complete) throw new ApiError(409, "Upload already completed.");
  if (!Number.isInteger(n) || n < 0 || n >= file.chunkCount) throw new ApiError(400, "Invalid chunk index.");

  const data = Buffer.from(await req.arrayBuffer());
  const expected = n === file.chunkCount - 1 ? file.size - CHUNK_BYTES * (file.chunkCount - 1) : CHUNK_BYTES;
  if (data.length !== expected) throw new ApiError(400, "Chunk size mismatch.");
  if (n === 0) {
    const okSig = file.kind === "image" ? sniffImage(data) === file.mimeType : documentSignatureOk(data, file.mimeType);
    if (!okSig) {
      await PrivateFile.deleteOne({ _id: id });
      throw new ApiError(415, "The file content does not match its type.");
    }
  }
  await FileChunk.updateOne({ fileId: id, n }, { $set: { data } }, { upsert: true });
  const received = await FileChunk.countDocuments({ fileId: id });
  const complete = received === file.chunkCount;
  await PrivateFile.updateOne({ _id: id }, { $set: { receivedChunks: received, complete } });
  return { received, complete };
}

export async function deletePrivateFile(id: string) {
  await FileChunk.deleteMany({ fileId: id });
  await PrivateFile.deleteOne({ _id: id });
}
