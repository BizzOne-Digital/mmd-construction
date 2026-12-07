import { route, ok, requireCustomer } from "@/lib/api";
import { tradeTenderFilter } from "@/lib/permissions";
import { Bid, CustomerProject } from "@/models";

/** Tenders visible to the signed-in trade, with their own bid status. */
export const GET = route(async () => {
  const user = await requireCustomer();
  const [tenders, bids] = await Promise.all([
    CustomerProject.find(tradeTenderFilter(user.id))
      .sort({ bidDueDate: 1, updatedAt: -1 })
      .select("title location description status tradesRequired bidDueDate updatedAt")
      .lean<{ _id: unknown }[]>(),
    Bid.find({ tradeId: user.id }).select("projectId status amount").lean<{ projectId: unknown; status: string; amount: number }[]>(),
  ]);
  const mine = new Map(bids.map((b) => [String(b.projectId), b]));
  return ok(tenders.map((t) => ({ ...t, myBid: mine.get(String(t._id)) ?? null })));
});
