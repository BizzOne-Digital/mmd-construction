import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { customerProjectSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { Bid, CustomerProject, FileChunk, Message, PrivateFile, ProjectDocument, ProjectUpdate } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const id = assertId((await ctx.params).id);
  const project = await CustomerProject.findById(id).select("+internalNotes").populate("customerIds", "name email companyName").lean();
  if (!project) throw new ApiError(404, "Tender not found.");
  const [updates, documents, bids] = await Promise.all([
    ProjectUpdate.find({ projectId: id }).sort({ publishedAt: -1 }).lean(),
    ProjectDocument.find({ projectId: id }).sort({ createdAt: -1 }).lean(),
    Bid.find({ projectId: id }).sort({ amount: 1 }).populate("tradeId", "name email companyName phone trade").lean(),
  ]);
  return ok({ project, updates, documents, bids });
});

export const PUT = route(async (req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const input = await parseBody(req, customerProjectSchema);
  const doc = await CustomerProject.findByIdAndUpdate(id, { $set: input }, { returnDocument: "after", runValidators: true }).select("_id").lean();
  if (!doc) throw new ApiError(404, "Tender not found.");
  await audit(user, "update", "customer-project", id, `${input.title} - ${input.status}`);
  return ok({ saved: true });
});

/** Permanently deletes a tender and all of its private files, updates, documents, bids, and messages. */
export const DELETE = route(async (_req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const project = await CustomerProject.findById(id).select("title").lean<{ title: string }>();
  if (!project) throw new ApiError(404, "Tender not found.");
  const files = await PrivateFile.find({ projectId: id }).select("_id").lean();
  await FileChunk.deleteMany({ fileId: { $in: files.map((f) => f._id) } });
  await Promise.all([
    PrivateFile.deleteMany({ projectId: id }),
    ProjectDocument.deleteMany({ projectId: id }),
    ProjectUpdate.deleteMany({ projectId: id }),
    Message.deleteMany({ projectId: id }),
    Bid.deleteMany({ projectId: id }),
    CustomerProject.deleteOne({ _id: id }),
  ]);
  await audit(user, "delete", "customer-project", id, project.title);
  return ok({ deleted: true });
});
