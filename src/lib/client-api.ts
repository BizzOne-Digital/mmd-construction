"use client";

export class ClientApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

type Opts = { method?: string; body?: unknown; signal?: AbortSignal; raw?: BodyInit; headers?: Record<string, string> };

/** Fetch wrapper for internal APIs: adds the CSRF header, parses the JSON envelope, throws on failure. */
export async function api<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const method = opts.method ?? (opts.body !== undefined || opts.raw ? "POST" : "GET");
  const headers: Record<string, string> = { "x-mmd-csrf": "1", ...(opts.headers ?? {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers,
      body: opts.raw ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
      signal: opts.signal,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ClientApiError("Network error. Please check your connection and try again.", 0);
  }
  let json: { success?: boolean; data?: T; error?: string; details?: { path: string; message: string }[] } & Record<string, unknown> = {};
  try {
    json = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok || json.success === false) {
    if (res.status === 401 && typeof window !== "undefined") {
      const portal = window.location.pathname.startsWith("/admin") ? "/admin/login" : window.location.pathname.startsWith("/portal") ? "/portal/login" : null;
      if (portal && !window.location.pathname.endsWith("/login")) window.location.assign(`${portal}?expired=1`);
    }
    throw new ClientApiError(json.error || `Request failed (${res.status})`, res.status, json.details);
  }
  return (json.data !== undefined ? json.data : json) as T;
}
