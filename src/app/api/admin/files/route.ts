import { route, ok, requireAdmin, parseBody, ApiError } from "@/lib/api";
import { fileInitSchema } from "@/lib/validation";
import { CHUNK_BYTES, DOCUMENT_TYPES, IMAGE_TYPES, MAX_DOCUMENT_BYTES, MAX_IMAGE_BYTES } from "@/lib/uploads";
import { CustomerProject, FileChunk, PrivateFile } from "@/models";

/**
 * Starts a chunked private upload. Each chunk is sent separately (below serverless body limits)
 * and stored in MongoDB, so large documents work on Vercel without touching the filesystem.
 */
export const POST = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, fileInitSchema);
  const allowed = input.kind === "image" ? IMAGE_TYPES : DOCUMENT_TYPES;
  const max = input.kind === "image" ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;
  if (!allowed[input.mimeType]) throw new ApiError(415, "This file type is not allowed.");
  if (input.size > max) throw new ApiError(413, `File must be ${Math.round(max / 1024 / 1024)} MB or smaller.`);
  if (!(await CustomerProject.exists({ _id: input.projectId }))) throw new ApiError(404, "Project not found.");

  // Opportunistic cleanup of abandoned uploads (older than 24h and never completed).
  const stale = await PrivateFile.find({ complete: false, createdAt: { $lt: new Date(Date.now() - 86400000) } }).select("_id").limit(50).lean();
  if (stale.length) {
    const ids = stale.map((s) => s._id);
    await FileChunk.deleteMany({ fileId: { $in: ids } });
    await PrivateFile.deleteMany({ _id: { $in: ids } });
  }

  const chunkCount = Math.max(1, Math.ceil(input.size / CHUNK_BYTES));
  const file = await PrivateFile.create({ ...input, chunkCount, uploadedBy: user.id });
  return ok({ id: String(file._id), chunkSize: CHUNK_BYTES, chunkCount }, 201);
});
