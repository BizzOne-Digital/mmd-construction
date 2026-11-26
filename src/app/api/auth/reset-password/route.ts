import bcrypt from "bcryptjs";
import { route, ok, parseBody, getIp, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { resetSchema } from "@/lib/validation";
import { hashToken, destroyAllSessionsFor } from "@/lib/session";
import { audit } from "@/lib/audit";
import { AuthToken, User } from "@/models";

/** Completes both account setup invitations and password resets. Tokens are single-use. */
export const POST = route(async (req) => {
  const { token, password } = await parseBody(req, resetSchema);
  await rateLimit(`reset:ip:${getIp(req)}`, 20, 60 * 60);
  const record = await AuthToken.findOneAndUpdate(
    { tokenHash: hashToken(token), usedAt: null, expiresAt: { $gt: new Date() } },
    { $set: { usedAt: new Date() } },
  ).lean<{ userId: unknown; type: string }>();
  if (!record) throw new ApiError(400, "This link is invalid or has expired. Please request a new one.");
  const user = await User.findById(record.userId).select("name role isActive").lean<{ _id: unknown; name: string; role: "admin" | "customer"; isActive: boolean }>();
  if (!user || !user.isActive) throw new ApiError(400, "This account is not active.");
  const passwordHash = await bcrypt.hash(password, 12);
  await User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
  await destroyAllSessionsFor(String(record.userId));
  await audit({ id: String(user._id), name: user.name, email: "", role: user.role, companyName: "", phone: "" }, record.type === "invite" ? "account-setup" : "password-reset", "user", String(user._id));
  return ok({ role: user.role, redirect: user.role === "admin" ? "/admin/login" : "/portal/login" });
});
