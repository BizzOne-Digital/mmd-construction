import { route, ok, requireAdmin, assertId, ApiError } from "@/lib/api";
import { deletePrivateFile, receiveChunk } from "@/lib/private-files";
import { Bid, ProjectDocument } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

/** Receives one chunk: PUT /api/admin/files/:id?n=<index> with the raw bytes as the body. */
export const PUT = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const id = assertId((await ctx.params).id);
  return ok(await receiveChunk(req, id));
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const id = assertId((await ctx.params).id);
  if (await ProjectDocument.exists({ storageId: id })) throw new ApiError(409, "Delete the document record instead.");
  if (await Bid.exists({ fileId: id })) throw new ApiError(409, "This file is attached to a bid.");
  await deletePrivateFile(id);
  return ok({ deleted: true });
});
