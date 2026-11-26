import { route, ok, requireAdmin, pageParams } from "@/lib/api";
import { audit } from "@/lib/audit";
import { escapeRegex } from "@/lib/utils";
import { INQUIRY_STATUSES, PROJECT_TYPES, REQUIRED_SERVICES } from "@/config/site";
import { Inquiry } from "@/models";

function buildFilter(url: URL) {
  const filter: Record<string, unknown> = {};
  const status = url.searchParams.get("status") ?? "";
  const type = url.searchParams.get("projectType") ?? "";
  const service = url.searchParams.get("service") ?? "";
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  if ((INQUIRY_STATUSES as readonly string[]).includes(status)) filter.status = status;
  if ((PROJECT_TYPES as readonly string[]).includes(type)) filter.projectType = type;
  if ((REQUIRED_SERVICES as readonly string[]).includes(service)) filter.requiredService = service;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { companyName: rx }, { email: rx }, { projectLocation: rx }, { phone: rx }];
  }
  return filter;
}

const csvCell = (v: unknown) => {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // prevent CSV formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET = route(async (req) => {
  const user = await requireAdmin();
  const url = new URL(req.url);
  const filter = buildFilter(url);

  if (url.searchParams.get("format") === "csv") {
    const rows = await Inquiry.find(filter).sort({ createdAt: -1 }).limit(5000).lean<Record<string, unknown>[]>();
    const cols = ["createdAt", "status", "fullName", "companyName", "email", "phone", "projectType", "requiredService", "projectLocation", "estimatedBudget", "expectedStartDate", "followUpDate", "description"];
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\r\n");
    await audit(user, "export", "inquiry", "", `Exported ${rows.length} inquiries`);
    return new Response("﻿" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="mmd-inquiries.csv"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  const { page, limit, skip } = pageParams(url, 15);
  const [items, total, counts] = await Promise.all([
    Inquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("-internalNotes -fingerprint").lean(),
    Inquiry.countDocuments(filter),
    Inquiry.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  return ok({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) });
});
