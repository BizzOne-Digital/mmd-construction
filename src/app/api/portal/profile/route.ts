import { route, ok, requireCustomer, parseBody } from "@/lib/api";
import { profileSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { User } from "@/models";

export const GET = route(async () => {
  const user = await requireCustomer();
  return ok(await User.findById(user.id).select("name email companyName phone contactPreference lastLoginAt createdAt").lean());
});

/** Email changes are not self-service; they require MMD Construction staff (sensitive change). */
export const PUT = route(async (req) => {
  const user = await requireCustomer();
  const input = await parseBody(req, profileSchema);
  await User.updateOne({ _id: user.id }, { $set: input });
  await audit(user, "update", "profile", user.id, "Customer updated profile");
  return ok({ saved: true });
});
