import { route, ok, requireCustomer } from "@/lib/api";
import { CustomerProject } from "@/models";

export const GET = route(async () => {
  const user = await requireCustomer();
  const projects = await CustomerProject.find({ customerIds: user.id, isArchived: false })
    .sort({ updatedAt: -1 })
    .select("title location description status progress startDate estimatedCompletionDate updatedAt")
    .lean();
  return ok(projects);
});
