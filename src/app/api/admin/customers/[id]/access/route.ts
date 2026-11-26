import { route, ok, requireAdmin, assertId, ApiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { issueAccessLink } from "@/lib/invites";
import { User } from "@/models";

/** Sends (or re-sends) a secure setup invitation, or a password reset link if the account is already set up. */
export const POST = route(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  const admin = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const user = await User.findOne({ _id: id, role: "customer" }).select("+passwordHash name email isActive").lean<{
    _id: unknown; name: string; email: string; isActive: boolean; passwordHash?: string | null;
  }>();
  if (!user) throw new ApiError(404, "Customer not found.");
  if (!user.isActive) throw new ApiError(400, "Activate the account before sending access.");
  const access = await issueAccessLink({ _id: user._id, name: user.name, email: user.email, hasPassword: Boolean(user.passwordHash) });
  await audit(admin, access.type === "invite" ? "invite" : "reset-access", "customer", id, user.email);
  return ok(access);
});
