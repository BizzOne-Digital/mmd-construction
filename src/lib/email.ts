import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { smtpConfigured } from "./env";

let transporter: Transporter | null = null;

function getTransport() {
  if (!smtpConfigured()) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends an email when SMTP is configured. Never throws - email is best-effort and never blocks saving data. */
export async function sendMail(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  const t = getTransport();
  if (!t) return { sent: false, reason: "smtp-not-configured" as const };
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM,
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      text: opts.text,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#172435;white-space:pre-wrap">${esc(opts.text)}</div>`,
    });
    return { sent: true as const };
  } catch (err) {
    console.error("[email] send failed", err);
    return { sent: false, reason: "send-failed" as const };
  }
}

export function adminNotificationEmail() {
  return process.env.ADMIN_NOTIFICATION_EMAIL || "";
}
