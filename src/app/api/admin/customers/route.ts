import { route, ok, requireAdmin, parseBody, pageParams, ApiError } from "@/lib/api";
import { customerCreateSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { issueAccessLink } from "@/lib/invites";
import { escapeRegex } from "@/lib/utils";
import { CustomerProject, User } from "@/models";

export const GET = route(async (req) => {
  await requireAdmin();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const all = url.searchParams.get("all") === "1";
  const filter: Record<string, unknown> = { role: "customer" };
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { email: rx }, { companyName: rx }, { trade: rx }];
  }
  if (all) return ok(await User.find(filter).sort({ name: 1 }).select("name email companyName trade isActive").limit(500).lean());

  const { page, limit, skip } = pageParams(url, 15);
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("+passwordHash name email companyName trade phone isActive lastLoginAt createdAt").lean<
      { _id: unknown; passwordHash?: string | null }[]
    >(),
    User.countDocuments(filter),
  ]);
  const ids = items.map((i) => i._id);
  const counts = await CustomerProject.aggregate<{ _id: unknown; n: number }>([
    { $match: { customerIds: { $in: ids } } },
    { $unwind: "$customerIds" },
    { $match: { customerIds: { $in: ids } } },
    { $group: { _id: "$customerIds", n: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));
  return ok({
    items: items.map(({ passwordHash, ...rest }) => ({ ...rest, accountSetup: Boolean(passwordHash), projectCount: countMap.get(String(rest._id)) ?? 0 })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const POST = route(async (req) => {
  const admin = await requireAdmin();
  const input = await parseBody(req, customerCreateSchema);
  if (await User.exists({ email: input.email })) throw new ApiError(409, "An account with this email already exists.");
  const user = await User.create({ name: input.name, email: input.email, companyName: input.companyName, trade: input.trade, phone: input.phone, role: "customer", isActive: true });
  if (input.projectIds.length) await CustomerProject.updateMany({ _id: { $in: input.projectIds } }, { $addToSet: { customerIds: user._id } });
  const access = await issueAccessLink({ _id: user._id, name: user.name, email: user.email, hasPassword: false });
  await audit(admin, "create", "customer", String(user._id), `${input.name} <${input.email}>`);
  return ok({ id: String(user._id), access }, 201);
});
