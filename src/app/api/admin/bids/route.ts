import { route, ok, requireAdmin } from "@/lib/api";
import { Bid } from "@/models";

/** All bids, optionally for one tender (?projectId=). */
export const GET = route(async (req) => {
  await requireAdmin();
  const projectId = new URL(req.url).searchParams.get("projectId");
  const filter: Record<string, unknown> = {};
  if (projectId && /^[a-f0-9]{24}$/i.test(projectId)) filter.projectId = projectId;
  const bids = await Bid.find(filter)
    .sort({ amount: 1 })
    .limit(500)
    .populate("tradeId", "name email companyName phone trade")
    .populate("projectId", "title")
    .lean();
  return ok(bids);
});
