import { route, ok, requireCustomer } from "@/lib/api";
import { customerProjectIds } from "@/lib/permissions";
import { DOC_CATEGORIES } from "@/config/site";
import { ProjectDocument } from "@/models";

export const GET = route(async (req) => {
  const user = await requireCustomer();
  const ids = await customerProjectIds(user.id);
  const url = new URL(req.url);
  const category = url.searchParams.get("category") ?? "";
  const projectId = url.searchParams.get("projectId") ?? "";
  const filter: Record<string, unknown> = { projectId: { $in: ids } };
  if ((DOC_CATEGORIES as readonly string[]).includes(category)) filter.category = category;
  if (projectId && ids.some((i) => String(i) === projectId)) filter.projectId = projectId;
  const docs = await ProjectDocument.find(filter)
    .sort({ createdAt: -1 })
    .limit(300)
    .populate("projectId", "title")
    .select("title category filename mimeType size createdAt storageId projectId")
    .lean();
  return ok(docs);
});
