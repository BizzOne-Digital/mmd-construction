import { route, ok, requireCustomer } from "@/lib/api";
import { customerProjectIds } from "@/lib/permissions";
import { Bid, CustomerProject, Message, ProjectDocument } from "@/models";

export const GET = route(async () => {
  const user = await requireCustomer();
  const ids = await customerProjectIds(user.id);
  const [open, bids, documents, unread] = await Promise.all([
    CustomerProject.find({ _id: { $in: ids }, status: "Open for Bids" })
      .sort({ bidDueDate: 1 })
      .limit(8)
      .select("title location tradesRequired bidDueDate announcement updatedAt")
      .lean(),
    Bid.find({ tradeId: user.id }).sort({ updatedAt: -1 }).limit(8).populate("projectId", "title status bidDueDate").select("projectId amount status submittedAt").lean(),
    ProjectDocument.find({ projectId: { $in: ids } }).sort({ createdAt: -1 }).limit(5).populate("projectId", "title").select("title category filename size createdAt storageId projectId").lean(),
    Message.countDocuments({ projectId: { $in: ids }, fromAdmin: true, readAt: null }),
  ]);
  return ok({ user: { name: user.name, companyName: user.companyName }, open, bids: bids.filter((b) => b.projectId), documents, unread, tenderCount: ids.length });
});
