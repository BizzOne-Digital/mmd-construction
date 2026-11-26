import "server-only";
import { AuthToken } from "@/models";
import { appUrl } from "./env";
import { sendMail } from "./email";
import { hashToken, randomToken } from "./session";

/**
 * Creates a single-use secure setup/reset link for a customer. The raw token is never stored.
 * Emails the link when SMTP is configured; the admin can also copy it to share securely.
 */
export async function issueAccessLink(user: { _id: unknown; name: string; email: string; hasPassword: boolean }) {
  const type = user.hasPassword ? "reset" : "invite";
  const token = randomToken();
  const hours = type === "invite" ? 72 : 24;
  await AuthToken.updateMany({ userId: user._id, usedAt: null }, { $set: { usedAt: new Date() } });
  await AuthToken.create({ userId: user._id, tokenHash: hashToken(token), type, expiresAt: new Date(Date.now() + hours * 3600 * 1000) });
  const link = `${appUrl()}/portal/reset-password?token=${token}${type === "invite" ? "&setup=1" : ""}`;
  const mail = await sendMail({
    to: user.email,
    subject: type === "invite" ? "Your MMD Construction Customer Portal account" : "Reset your MMD Construction portal access",
    text:
      type === "invite"
        ? `Hello ${user.name},\n\nAn account has been created for you on the MMD Construction Customer Portal, where you can follow your project's progress, view documents, and message our team.\n\nSet your password using the secure link below (valid for ${hours} hours):\n${link}\n\nMMD Construction`
        : `Hello ${user.name},\n\nUse the secure link below to set a new password for the MMD Construction Customer Portal (valid for ${hours} hours):\n${link}\n\nMMD Construction`,
  });
  return { link, type, emailed: mail.sent, expiresInHours: hours };
}
