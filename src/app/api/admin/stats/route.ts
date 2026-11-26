import { route, ok, requireAdmin } from "@/lib/api";
import { ActivityLog, CustomerProject, Inquiry, Message, PortfolioProject, ProjectUpdate, User } from "@/models";

/** Real database statistics for the admin dashboard. */
export const GET = route(async () => {
  await requireAdmin();
  const [totalInquiries, newInquiries, portfolio, activeProjects, customers, pendingMessages, recentInquiries, recentUpdates, activity, recentCustomers] =
    await Promise.all([
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: "New" }),
      PortfolioProject.countDocuments(),
      CustomerProject.countDocuments({ isArchived: false, status: { $ne: "Completed" } }),
      User.countDocuments({ role: "customer" }),
      Message.countDocuments({ fromAdmin: false, readAt: null }),
      Inquiry.find().sort({ createdAt: -1 }).limit(6).select("fullName companyName projectType requiredService status createdAt").lean(),
      ProjectUpdate.find().sort({ publishedAt: -1 }).limit(5).populate("projectId", "title").select("title projectId publishedAt").lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).select("actorName action entity summary createdAt").lean(),
      User.find({ role: "customer" }).sort({ createdAt: -1 }).limit(5).select("name companyName isActive lastLoginAt").lean(),
    ]);
  return ok({
    totals: { totalInquiries, newInquiries, portfolio, activeProjects, customers, pendingMessages },
    recentInquiries,
    recentUpdates,
    activity,
    recentCustomers,
  });
});
