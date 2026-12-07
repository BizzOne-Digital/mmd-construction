import { route, ok, requireCustomer, assertId, ApiError } from "@/lib/api";
import { tradeTenderFilter } from "@/lib/permissions";
import { Bid, CustomerProject, ProjectDocument, ProjectUpdate } from "@/models";

/** Tender detail for a trade. Internal notes and other trades' bids are never included. */
export const GET = route(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireCustomer();
  const id = assertId((await ctx.params).id);
  const project = await CustomerProject.findOne({ _id: id, ...tradeTenderFilter(user.id) })
    .select("title location description status tradesRequired bidDueDate siteVisit announcement updatedAt")
    .lean<{ status: string; bidDueDate: Date | null }>();
  if (!project) throw new ApiError(404, "Tender not found.");
  const [updates, documents, myBid] = await Promise.all([
    ProjectUpdate.find({ projectId: id, isCustomerVisible: true }).sort({ publishedAt: -1 }).select("title description images publishedAt").lean(),
    ProjectDocument.find({ projectId: id }).sort({ createdAt: -1 }).select("title category filename mimeType size createdAt storageId").lean(),
    Bid.findOne({ projectId: id, tradeId: user.id }).select("amount notes fileId filename status submittedAt").lean(),
  ]);
  const acceptingBids = project.status === "Open for Bids" && (!project.bidDueDate || new Date(project.bidDueDate).getTime() > Date.now());
  return ok({ project, updates, documents, myBid, acceptingBids });
});
