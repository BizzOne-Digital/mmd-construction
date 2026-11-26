import "server-only";

type ServerEnv = {
  MONGODB_URI: string;
  SESSION_SECRET: string;
  APP_URL: string;
  isProd: boolean;
};

let cached: ServerEnv | null = null;

/** Validates required server environment variables. Throws a clear error when misconfigured. */
export function env(): ServerEnv {
  if (cached) return cached;
  const missing: string[] = [];
  const MONGODB_URI = process.env.MONGODB_URI ?? "";
  const SESSION_SECRET = process.env.SESSION_SECRET ?? "";
  if (!MONGODB_URI) missing.push("MONGODB_URI");
  if (!SESSION_SECRET) missing.push("SESSION_SECRET");
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  if (SESSION_SECRET.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters long");
  cached = {
    MONGODB_URI,
    SESSION_SECRET,
    APP_URL: (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, ""),
    isProd: process.env.NODE_ENV === "production",
  };
  return cached;
}

export function hasDatabase() {
  return Boolean(process.env.MONGODB_URI);
}

export function appUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_FROM);
}
