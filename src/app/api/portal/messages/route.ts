import { route, ok, requireCustomer } from "@/lib/api";
import { customerProjectIds } from "@/lib/permissions";
import { threadSummaries } from "@/lib/messages";
import { CustomerProject } from "@/models";

export const GET = route(async () => {
  const user = await requireCustomer();
  const ids = await customerProjectIds(user.id);
  const [threads, projects] = await Promise.all([
    threadSummaries(ids, "customer"),
    CustomerProject.find({ _id: { $in: ids } }).select("title").lean<{ _id: unknown; title: string }[]>(),
  ]);
  const byId = new Map(threads.map((t) => [String(t._id), t]));
  return ok(
    projects.map((p) => {
      const t = byId.get(String(p._id));
      return { projectId: String(p._id), title: p.title, last: t?.last ?? null, unread: t?.unread ?? 0, count: t?.count ?? 0 };
    }),
  );
});
