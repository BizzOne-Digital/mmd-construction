import bcrypt from "bcryptjs";
import { route, ok, parseBody, requireUser, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { passwordChangeSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { User } from "@/models";

/** Password change for signed-in users. Requires the current password (sensitive-change verification). */
export const POST = route(async (req) => {
  const user = await requireUser();
  const { currentPassword, newPassword } = await parseBody(req, passwordChangeSchema);
  await rateLimit(`pwchange:${user.id}`, 6, 15 * 60);
  const doc = await User.findById(user.id).select("+passwordHash").lean<{ passwordHash: string | null }>();
  if (!doc?.passwordHash || !(await bcrypt.compare(currentPassword, doc.passwordHash))) {
    throw new ApiError(400, "Your current password is incorrect.");
  }
  await User.updateOne({ _id: user.id }, { $set: { passwordHash: await bcrypt.hash(newPassword, 12) } });
  await audit(user, "password-change", "user", user.id);
  return ok({ updated: true });
});
