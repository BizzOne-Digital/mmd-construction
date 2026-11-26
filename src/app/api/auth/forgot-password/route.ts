import { route, ok, parseBody, getIp } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validation";
import { randomToken, hashToken } from "@/lib/session";
import { sendMail } from "@/lib/email";
import { appUrl } from "@/lib/env";
import { AuthToken, User } from "@/models";

/** Always responds the same way so account existence is never revealed. */
export const POST = route(async (req) => {
  const { email } = await parseBody(req, forgotSchema);
  await rateLimit(`forgot:ip:${getIp(req)}`, 10, 60 * 60);
  await rateLimit(`forgot:email:${email}`, 3, 60 * 60);
  const user = await User.findOne({ email, isActive: true }).select("_id name role").lean<{ _id: unknown; name: string; role: string }>();
  if (user) {
    const token = randomToken();
    await AuthToken.create({ userId: user._id, tokenHash: hashToken(token), type: "reset", expiresAt: new Date(Date.now() + 60 * 60 * 1000) });
    const base = user.role === "admin" ? "/admin" : "/portal";
    await sendMail({
      to: email,
      subject: "Reset your MMD Construction password",
      text: `Hello ${user.name},\n\nUse the link below to reset your password. This link expires in 1 hour.\n\n${appUrl()}${base}/reset-password?token=${token}\n\nIf you did not request this, you can ignore this email.\n\nMMD Construction`,
    });
  }
  return ok({ message: "If an account exists for that email, a reset link has been sent." });
});
