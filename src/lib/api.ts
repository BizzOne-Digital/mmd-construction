import "server-only";
import { ZodError, type ZodType } from "zod";
import mongoose from "mongoose";
import { getSessionUser } from "./session";
import { connectDB } from "./db";
import type { SessionUser } from "@/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store, max-age=0" };

export function ok<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status, headers: PRIVATE_HEADERS });
}

export function fail(status: number, error: string, details?: unknown) {
  return Response.json({ success: false, error, details }, { status, headers: PRIVATE_HEADERS });
}

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

/** Centralized error handling, CSRF enforcement for state-changing requests, and DB connection. */
export function route<C = unknown>(handler: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") assertSameOrigin(req);
      await connectDB();
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) return fail(err.status, err.message, err.details);
      if (err instanceof ZodError) {
        return fail(422, "Please check the highlighted fields.", err.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
      }
      if (err instanceof mongoose.Error.CastError) return fail(400, "Invalid identifier.");
      if ((err as { code?: number })?.code === 11000) return fail(409, "A record with this value already exists.");
      console.error("[api]", req.method, new URL(req.url).pathname, err);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

/**
 * CSRF protection: state-changing requests must originate from this site and carry a custom header
 * (browsers cannot attach custom headers cross-origin without a CORS preflight, which we never allow).
 */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      throw new ApiError(403, "Invalid request origin.");
    }
    if (host && originHost !== host) throw new ApiError(403, "Invalid request origin.");
  }
  if (req.headers.get("x-mmd-csrf") !== "1") throw new ApiError(403, "Missing CSRF header.");
}

export async function requireUser(role?: "admin" | "customer"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new ApiError(401, "Please sign in to continue.");
  if (role && user.role !== role) throw new ApiError(403, "You do not have access to this resource.");
  return user;
}

export const requireAdmin = () => requireUser("admin");
export const requireCustomer = () => requireUser("customer");

export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body.");
  }
  return schema.parse(json);
}

export function getIp(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

export function assertId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid identifier.");
  return id;
}

export function pageParams(url: URL, defaultLimit = 20) {
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}
