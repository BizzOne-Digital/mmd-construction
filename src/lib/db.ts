import "server-only";
import mongoose from "mongoose";
import { env } from "./env";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalForDb = globalThis as unknown as { __mongoose?: Cache };
const cache: Cache = globalForDb.__mongoose ?? { conn: null, promise: null };
globalForDb.__mongoose = cache;

mongoose.set("strictQuery", true);

/** Reusable cached connection for dev hot-reload and serverless invocations. */
export async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(env().MONGODB_URI, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}
