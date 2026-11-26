import { route, ok, requireAdmin } from "@/lib/api";
import { threadSummaries } from "@/lib/messages";
import { CustomerProject } from "@/models";

/** All project threads plus active projects (so admins can start a new conversation). */
export const GET = route(async () => {
  await requireAdmin();
  const [threads, projects] = await Promise.all([
    threadSummaries(null, "admin"),
    CustomerProject.find({ isArchived: false }).sort({ title: 1 }).select("title customerIds").populate("customerIds", "name companyName").limit(500).lean<
      { _id: unknown; title: string; customerIds: { name: string; companyName?: string }[] }[]
    >(),
  ]);
  const byId = new Map(threads.map((t) => [String(t._id), t]));
  const list = projects.map((p) => {
    const t = byId.get(String(p._id));
    return {
      projectId: String(p._id),
      title: p.title,
      customers: p.customerIds.map((c) => c.name).join(", "),
      last: t?.last ?? null,
      unread: t?.unread ?? 0,
      count: t?.count ?? 0,
    };
  });
  list.sort((a, b) => (b.last ? new Date(b.last.createdAt).getTime() : 0) - (a.last ? new Date(a.last.createdAt).getTime() : 0));
  return ok(list);
});
