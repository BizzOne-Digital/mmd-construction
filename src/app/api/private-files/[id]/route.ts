import { route, requireUser, assertId, ApiError } from "@/lib/api";
import { assertProjectAccess } from "@/lib/permissions";
import { sanitizeDownloadName } from "@/lib/uploads";
import { toBuffer } from "@/lib/buffers";
import { FileChunk, PrivateFile } from "@/models";

/** Authenticated, project-authorized access to private photos and documents. Never publicly cached. */
export const GET = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const id = assertId((await ctx.params).id);
  const file = await PrivateFile.findById(id).lean<{
    _id: unknown; projectId: unknown; filename: string; mimeType: string; complete: boolean; isBidFile?: boolean; uploadedBy?: unknown;
  }>();
  if (!file || !file.complete) throw new ApiError(404, "File not found.");
  // Bid attachments are confidential: only MMD admins and the submitting trade may open them.
  if (file.isBidFile && user.role !== "admin" && String(file.uploadedBy) !== user.id) throw new ApiError(404, "File not found.");
  await assertProjectAccess(user, String(file.projectId));

  const chunks = await FileChunk.find({ fileId: file._id }).sort({ n: 1 }).lean<{ data: unknown }[]>();
  const body = Buffer.concat(chunks.map((c) => toBuffer(c.data)));
  const download = new URL(req.url).searchParams.get("download") === "1";
  const inlineSafe = file.mimeType.startsWith("image/") || file.mimeType === "application/pdf";
  const name = sanitizeDownloadName(file.filename);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": inlineSafe ? file.mimeType : "application/octet-stream",
      "Content-Length": String(body.length),
      "Content-Disposition": `${download || !inlineSafe ? "attachment" : "inline"}; filename="${name}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
