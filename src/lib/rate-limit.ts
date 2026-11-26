import "server-only";
import { RateLimit } from "@/models";
import { ApiError } from "./api";

/** Fixed-window rate limiter backed by MongoDB so limits hold across serverless instances. */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const now = new Date();
  const hit = await RateLimit.findOneAndUpdate(
    { key, expiresAt: { $gt: now } },
    { $inc: { count: 1 } },
    { returnDocument: "after" },
  ).lean<{ count: number }>();
  if (hit) {
    if (hit.count > limit) throw new ApiError(429, "Too many attempts. Please wait a few minutes and try again.");
    return;
  }
  await RateLimit.updateOne(
    { key },
    { $set: { count: 1, expiresAt: new Date(now.getTime() + windowSeconds * 1000) } },
    { upsert: true },
  );
}
