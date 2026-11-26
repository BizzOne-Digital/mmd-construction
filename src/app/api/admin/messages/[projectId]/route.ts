import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { z } from "zod";
import { notifyNewMessage } from "@/lib/messages";
import { CustomerProject, Message } from "@/models";

type Ctx = { params: Promise<{ projectId: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const projectId = assertId((await ctx.params).projectId);
  const project = await CustomerProject.findById(projectId).select("title customerIds").populate("customerIds", "name email").lean();
  if (!project) throw new ApiError(404, "Project not found.");
  const messages = await Message.find({ projectId }).sort({ createdAt: 1 }).limit(500).populate("senderId", "name role").lean();
  await Message.updateMany({ projectId, fromAdmin: false, readAt: null }, { $set: { readAt: new Date() } });
  return ok({ project, messages });
});

export const POST = route(async (req, ctx: Ctx) => {
  const user = await requireAdmin();
  const projectId = assertId((await ctx.params).projectId);
  const { body } = await parseBody(req, z.object({ body: z.string().trim().min(1, "Message cannot be empty").max(5000) }));
  const project = await CustomerProject.findById(projectId).select("customerIds").populate("customerIds", "name email isActive").lean<{
    customerIds: { _id: unknown; name: string; email: string; isActive: boolean }[];
  }>();
  if (!project) throw new ApiError(404, "Project not found.");
  const msg = await Message.create({ projectId, senderId: user.id, recipientId: project.customerIds[0]?._id ?? null, fromAdmin: true, body });
  await notifyNewMessage({
    projectId,
    fromAdmin: true,
    senderName: user.name,
    body,
    recipients: project.customerIds.filter((c) => c.isActive).map((c) => ({ email: c.email, name: c.name })),
  });
  return ok(msg, 201);
});
