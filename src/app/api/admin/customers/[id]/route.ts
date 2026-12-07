import { z } from "zod";
import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { customerUpdateSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { destroyAllSessionsFor } from "@/lib/session";
import { CustomerProject, User } from "@/models";

type Ctx = { params: Promise<{ id: string }> };
const patchSchema = customerUpdateSchema.extend({ projectIds: z.array(z.string().regex(/^[a-f0-9]{24}$/i)).max(50).optional() });

export const GET = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const id = assertId((await ctx.params).id);
  const user = await User.findOne({ _id: id, role: "customer" })
    .select("+passwordHash name email companyName trade phone contactPreference isActive lastLoginAt createdAt")
    .lean<{ passwordHash?: string | null } & Record<string, unknown>>();
  if (!user) throw new ApiError(404, "Trade not found.");
  const projects = await CustomerProject.find({ customerIds: id }).select("title status bidDueDate isArchived").lean();
  const { passwordHash, ...rest } = user;
  return ok({ ...rest, accountSetup: Boolean(passwordHash), projects });
});

export const PATCH = route(async (req, ctx: Ctx) => {
  const admin = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const { projectIds, ...input } = await parseBody(req, patchSchema);
  if (input.email && (await User.exists({ email: input.email, _id: { $ne: id } }))) throw new ApiError(409, "Another account already uses this email.");
  const user = await User.findOneAndUpdate({ _id: id, role: "customer" }, { $set: input }, { returnDocument: "after" }).select("name isActive").lean<{ name: string }>();
  if (!user) throw new ApiError(404, "Trade not found.");
  if (projectIds) {
    await CustomerProject.updateMany({ customerIds: id, _id: { $nin: projectIds } }, { $pull: { customerIds: id } });
    await CustomerProject.updateMany({ _id: { $in: projectIds } }, { $addToSet: { customerIds: id } });
  }
  // Deactivation or email change immediately revokes existing sessions.
  if (input.isActive === false || input.email) await destroyAllSessionsFor(id);
  await audit(admin, "update", "customer", id, input.isActive === false ? "Deactivated account" : input.isActive ? "Activated account" : `Updated ${user.name}`);
  return ok({ saved: true });
});
