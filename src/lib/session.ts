import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connectDB } from "./db";
import { env } from "./env";
import { Session, User } from "@/models";
import type { SessionUser } from "@/types";

export const SESSION_COOKIE = "mmd_session";
const TTL = { admin: 12 * 60 * 60 * 1000, customer: 7 * 24 * 60 * 60 * 1000 };

export function hashToken(token: string) {
  return createHmac("sha256", env().SESSION_SECRET).update(token).digest("hex");
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("hex");
}

export function sha256(input: string) {
  return createHash("sha256").update(input).digest("hex");
}

export async function createSession(userId: string, role: "admin" | "customer", userAgent = "") {
  await connectDB();
  const token = randomToken();
  const expiresAt = new Date(Date.now() + TTL[role]);
  await Session.create({ userId, tokenHash: hashToken(token), expiresAt, userAgent: userAgent.slice(0, 300) });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env().isProd,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await Session.deleteOne({ tokenHash: hashToken(token) });
  }
  jar.delete(SESSION_COOKIE);
}

export async function destroyAllSessionsFor(userId: string) {
  await connectDB();
  await Session.deleteMany({ userId });
}

/** Resolves the authenticated user from the session cookie. Validates expiry and account status server-side. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length !== 64 || !/^[a-f0-9]+$/.test(token)) return null;
  await connectDB();
  const session = await Session.findOne({ tokenHash: hashToken(token) }).select("userId expiresAt").lean<{ userId: unknown; expiresAt: Date }>();
  if (!session || session.expiresAt.getTime() < Date.now()) return null;
  const user = await User.findById(session.userId)
    .select("name email role companyName phone isActive")
    .lean<{ _id: unknown; name: string; email: string; role: "admin" | "customer"; companyName?: string; phone?: string; isActive: boolean }>();
  if (!user || !user.isActive) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    companyName: user.companyName ?? "",
    phone: user.phone ?? "",
  };
}
