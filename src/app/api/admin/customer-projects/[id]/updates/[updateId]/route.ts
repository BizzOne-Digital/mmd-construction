import { route, ok, requireAdmin, assertId, ApiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { FileChunk, PrivateFile, ProjectUpdate } from "@/models";

export const DELETE = route(async (_req, ctx: { params: Promise<{ id: string; updateId: string }> }) => {
  const user = await requireAdmin();
  const { id, updateId } = await ctx.params;
  const doc = await ProjectUpdate.findOneAndDelete({ _id: assertId(updateId), projectId: assertId(id) }).lean<{ title: string; images: unknown[] }>();
  if (!doc) throw new ApiError(404, "Update not found.");
  if (doc.images?.length) {
    await FileChunk.deleteMany({ fileId: { $in: doc.images } });
    await PrivateFile.deleteMany({ _id: { $in: doc.images } });
  }
  await audit(user, "delete", "project-update", updateId, doc.title);
  return ok({ deleted: true });
});
