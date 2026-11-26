import { route, ok, requireAdmin, parseBody } from "@/lib/api";
import { profileSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { User } from "@/models";

export const GET = route(async () => {
  const user = await requireAdmin();
  return ok(await User.findById(user.id).select("name email companyName phone contactPreference lastLoginAt createdAt").lean());
});

export const PUT = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, profileSchema);
  await User.updateOne({ _id: user.id }, { $set: input });
  await audit(user, "update", "profile", user.id);
  return ok({ saved: true });
});
