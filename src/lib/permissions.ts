import "server-only";
import mongoose from "mongoose";
import { CustomerProject } from "@/models";
import { ApiError } from "./api";
import type { SessionUser } from "@/types";

/**
 * Tenders a trade account may see: not archived, not a draft, and either open to all trades
 * or the trade was specifically invited (customerIds).
 */
export function tradeTenderFilter(userId: string) {
  return {
    isArchived: false,
    status: { $ne: "Draft" },
    $or: [{ openToAllTrades: true }, { customerIds: new mongoose.Types.ObjectId(userId) }],
  };
}

/** Tender-level authorization: admins see everything; trades only tenders visible to them. */
export async function assertProjectAccess(user: SessionUser, projectId: string) {
  if (user.role === "admin") return;
  const exists = await CustomerProject.exists({ _id: projectId, ...tradeTenderFilter(user.id) });
  if (!exists) throw new ApiError(404, "Tender not found.");
}

export async function customerProjectIds(userId: string) {
  const rows = await CustomerProject.find(tradeTenderFilter(userId)).select("_id").lean();
  return rows.map((r) => r._id);
}
