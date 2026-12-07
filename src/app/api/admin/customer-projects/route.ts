import { route, ok, requireAdmin, parseBody, pageParams } from "@/lib/api";
import { customerProjectSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { escapeRegex } from "@/lib/utils";
import { PROJECT_STATUSES } from "@/config/site";
import { Bid, CustomerProject } from "@/models";

export const GET = route(async (req) => {
  await requireAdmin();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const status = url.searchParams.get("status") ?? "";
  const archived = url.searchParams.get("archived") === "1";
  const filter: Record<string, unknown> = { isArchived: archived };
  if ((PROJECT_STATUSES as readonly string[]).includes(status)) filter.status = status;
  if (q) filter.$or = [{ title: new RegExp(escapeRegex(q), "i") }, { location: new RegExp(escapeRegex(q), "i") }];
  if (url.searchParams.get("all") === "1") {
    return ok(await CustomerProject.find({ isArchived: false }).sort({ title: 1 }).select("title status").limit(500).lean());
  }
  const { page, limit, skip } = pageParams(url, 12);
  const [rows, total] = await Promise.all([
    CustomerProject.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).populate("customerIds", "name companyName").select("title location status tradesRequired bidDueDate openToAllTrades customerIds updatedAt isArchived").lean(),
    CustomerProject.countDocuments(filter),
  ]);
  const counts = await Bid.aggregate<{ _id: unknown; n: number }>([{ $match: { projectId: { $in: rows.map((r: { _id: unknown }) => r._id) } } }, { $group: { _id: "$projectId", n: { $sum: 1 } } }]);
  const byId = new Map(counts.map((c) => [String(c._id), c.n]));
  const items = rows.map((r: { _id: unknown }) => ({ ...r, bidCount: byId.get(String(r._id)) ?? 0 }));
  return ok({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const POST = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, customerProjectSchema);
  const doc = await CustomerProject.create(input);
  await audit(user, "create", "customer-project", String(doc._id), input.title);
  return ok({ id: String(doc._id) }, 201);
});
