import { route, ok, requireAdmin, assertId, ApiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { FileChunk, PrivateFile, ProjectDocument } from "@/models";

export const DELETE = route(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const doc = await ProjectDocument.findByIdAndDelete(id).lean<{ title: string; storageId: unknown }>();
  if (!doc) throw new ApiError(404, "Document not found.");
  await FileChunk.deleteMany({ fileId: doc.storageId });
  await PrivateFile.deleteOne({ _id: doc.storageId });
  await audit(user, "delete", "document", id, doc.title);
  return ok({ deleted: true });
});
