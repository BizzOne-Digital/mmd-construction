import { route, ok, requireCustomer } from "@/lib/api";
import { customerProjectIds } from "@/lib/permissions";
import { CustomerProject, Message, ProjectDocument, ProjectUpdate } from "@/models";

export const GET = route(async () => {
  const user = await requireCustomer();
  const ids = await customerProjectIds(user.id);
  const [projects, updates, documents, unread] = await Promise.all([
    CustomerProject.find({ _id: { $in: ids } }).sort({ updatedAt: -1 }).select("title location status progress startDate estimatedCompletionDate milestones announcement updatedAt").lean<
      { _id: unknown; title: string; milestones: { title: string; dueDate?: Date | null; status: string }[] }[]
    >(),
    ProjectUpdate.find({ projectId: { $in: ids }, isCustomerVisible: true }).sort({ publishedAt: -1 }).limit(5).populate("projectId", "title").select("title description publishedAt projectId images").lean(),
    ProjectDocument.find({ projectId: { $in: ids } }).sort({ createdAt: -1 }).limit(5).populate("projectId", "title").select("title category filename size createdAt storageId projectId").lean(),
    Message.countDocuments({ projectId: { $in: ids }, fromAdmin: true, readAt: null }),
  ]);
  const upcoming = projects
    .flatMap((p) => p.milestones.filter((m) => m.status !== "Completed").map((m) => ({ ...m, projectId: String(p._id), projectTitle: p.title })))
    .sort((a, b) => (a.dueDate ? new Date(a.dueDate).getTime() : Infinity) - (b.dueDate ? new Date(b.dueDate).getTime() : Infinity))
    .slice(0, 5);
  return ok({ user: { name: user.name, companyName: user.companyName }, projects, updates, documents, unread, upcoming });
});
