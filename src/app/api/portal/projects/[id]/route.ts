import { route, ok, requireCustomer, assertId, ApiError } from "@/lib/api";
import { CustomerProject, ProjectDocument, ProjectUpdate } from "@/models";

/** Customer project detail. Internal notes are excluded by the schema and never selected here. */
export const GET = route(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireCustomer();
  const id = assertId((await ctx.params).id);
  const project = await CustomerProject.findOne({ _id: id, customerIds: user.id, isArchived: false })
    .select("title location description status progress startDate estimatedCompletionDate milestones announcement updatedAt")
    .lean();
  if (!project) throw new ApiError(404, "Project not found.");
  const [updates, documents] = await Promise.all([
    ProjectUpdate.find({ projectId: id, isCustomerVisible: true }).sort({ publishedAt: -1 }).select("title description images publishedAt").lean(),
    ProjectDocument.find({ projectId: id }).sort({ createdAt: -1 }).select("title category filename mimeType size createdAt storageId").lean(),
  ]);
  return ok({ project, updates, documents });
});
