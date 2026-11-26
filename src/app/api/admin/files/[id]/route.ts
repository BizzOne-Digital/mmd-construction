import { route, ok, requireAdmin, assertId, ApiError } from "@/lib/api";
import { CHUNK_BYTES, documentSignatureOk, sniffImage } from "@/lib/uploads";
import { FileChunk, PrivateFile, ProjectDocument } from "@/models";

type Ctx = { params: Promise<{ id: string }> };
type FileRow = { _id: unknown; kind: string; mimeType: string; size: number; chunkCount: number; complete: boolean };

/** Receives one chunk: PUT /api/admin/files/:id?n=<index> with the raw bytes as the body. */
export const PUT = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const id = assertId((await ctx.params).id);
  const n = Number(new URL(req.url).searchParams.get("n"));
  const file = await PrivateFile.findById(id).lean<FileRow>();
  if (!file) throw new ApiError(404, "Upload not found.");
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
  return ok({ received, complete });
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const id = assertId((await ctx.params).id);
  if (await ProjectDocument.exists({ storageId: id })) throw new ApiError(409, "Delete the document record instead.");
  await FileChunk.deleteMany({ fileId: id });
  await PrivateFile.deleteOne({ _id: id });
  return ok({ deleted: true });
});
