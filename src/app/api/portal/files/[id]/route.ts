import { route, ok, requireCustomer, assertId, ApiError } from "@/lib/api";
import { deletePrivateFile, receiveChunk } from "@/lib/private-files";
import { Bid, PrivateFile } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = route(async (req, ctx: Ctx) => {
  const user = await requireCustomer();
  const id = assertId((await ctx.params).id);
  return ok(await receiveChunk(req, id, user.id));
});

/** Removes an unfinished or unattached upload owned by this trade. */
export const DELETE = route(async (_req, ctx: Ctx) => {
  const user = await requireCustomer();
  const id = assertId((await ctx.params).id);
  if (!(await PrivateFile.exists({ _id: id, uploadedBy: user.id, isBidFile: true }))) throw new ApiError(404, "File not found.");
  if (await Bid.exists({ fileId: id })) throw new ApiError(409, "This file is attached to a bid.");
  await deletePrivateFile(id);
  return ok({ deleted: true });
});
