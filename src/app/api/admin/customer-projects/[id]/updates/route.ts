import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { projectUpdateSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { CustomerProject, PrivateFile, ProjectUpdate } from "@/models";

export const POST = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireAdmin();
  const projectId = assertId((await ctx.params).id);
  if (!(await CustomerProject.exists({ _id: projectId }))) throw new ApiError(404, "Project not found.");
  const input = await parseBody(req, projectUpdateSchema);
  // Only attach completed images that belong to this project.
  const valid = await PrivateFile.find({ _id: { $in: input.images }, projectId, kind: "image", complete: true }).select("_id").lean();
  const doc = await ProjectUpdate.create({ ...input, images: valid.map((v) => v._id), projectId, createdBy: user.id, publishedAt: new Date() });
  await CustomerProject.updateOne({ _id: projectId }, { $set: { updatedAt: new Date() } });
  await audit(user, "create", "project-update", String(doc._id), input.title);
  return ok(doc, 201);
});
