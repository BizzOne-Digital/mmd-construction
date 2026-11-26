import "server-only";
import { CustomerProject } from "@/models";
import { ApiError } from "./api";
import type { SessionUser } from "@/types";

/** Project-level authorization: admins see everything; customers only projects they are assigned to. */
export async function assertProjectAccess(user: SessionUser, projectId: string) {
  if (user.role === "admin") return;
  const exists = await CustomerProject.exists({ _id: projectId, customerIds: user.id, isArchived: false });
  if (!exists) throw new ApiError(404, "Project not found.");
}

export async function customerProjectIds(userId: string) {
  const rows = await CustomerProject.find({ customerIds: userId, isArchived: false }).select("_id").lean();
  return rows.map((r) => r._id);
}
