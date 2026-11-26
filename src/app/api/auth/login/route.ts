import bcrypt from "bcryptjs";
import { route, ok, parseBody, getIp, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { User } from "@/models";

// Equal-cost comparison when the account does not exist (prevents user enumeration by timing).
let dummyHash: string | null = null;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync("mmd-dummy-password", 12));

export const POST = route(async (req) => {
  const { email, password, portal } = await parseBody(req, loginSchema);
  const ip = getIp(req);
  await rateLimit(`login:ip:${ip}`, 30, 15 * 60);
  await rateLimit(`login:email:${email}`, 8, 15 * 60);

  const user = await User.findOne({ email }).select("+passwordHash name role isActive").lean<{
    _id: unknown; name: string; role: "admin" | "customer"; isActive: boolean; passwordHash: string | null;
  }>();
  const valid = await bcrypt.compare(password, user?.passwordHash || getDummyHash());
  if (!user || !user.passwordHash || !valid || user.role !== portal) {
    throw new ApiError(401, "Invalid email or password.");
  }
  if (!user.isActive) throw new ApiError(403, "This account is inactive. Please contact MMD Construction.");

  await createSession(String(user._id), user.role, req.headers.get("user-agent") ?? "");
  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  await audit({ id: String(user._id), name: user.name, email, role: user.role, companyName: "", phone: "" }, "login", "user", String(user._id));
  return ok({ role: user.role, redirect: user.role === "admin" ? "/admin" : "/portal" });
});
