import "server-only";
import { ActivityLog } from "@/models";
import type { SessionUser } from "@/types";

export async function audit(actor: SessionUser | null, action: string, entity: string, entityId = "", summary = "") {
  try {
    await ActivityLog.create({ actorId: actor?.id ?? null, actorName: actor?.name ?? "System", action, entity, entityId, summary });
  } catch (err) {
    console.error("[audit] failed", err);
  }
}
