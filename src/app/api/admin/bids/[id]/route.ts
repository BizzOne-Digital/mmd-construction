import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { bidStatusSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { Bid } from "@/models";

export const PATCH = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const { status } = await parseBody(req, bidStatusSchema);
  const bid = await Bid.findByIdAndUpdate(id, { $set: { status } }, { returnDocument: "after" }).select("_id").lean();
  if (!bid) throw new ApiError(404, "Bid not found.");
  await audit(user, "update", "bid", id, `Status: ${status}`);
  return ok({ saved: true });
});
