import { z } from "zod";
import { route, ok, requireCustomer, parseBody, assertId } from "@/lib/api";
import { assertProjectAccess } from "@/lib/permissions";
import { rateLimit } from "@/lib/rate-limit";
import { notifyNewMessage } from "@/lib/messages";
import { Message } from "@/models";

type Ctx = { params: Promise<{ projectId: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  const user = await requireCustomer();
  const projectId = assertId((await ctx.params).projectId);
  await assertProjectAccess(user, projectId);
  const raw = await Message.find({ projectId }).sort({ createdAt: 1 }).limit(500).populate("senderId", "name").select("body fromAdmin createdAt readAt senderId").lean<
    { _id: unknown; body: string; fromAdmin: boolean; createdAt: Date; readAt: Date | null; senderId: { _id: unknown; name: string } | null }[]
  >();
  await Message.updateMany({ projectId, fromAdmin: true, readAt: null }, { $set: { readAt: new Date() } });
  // Tender Q&A is shared with every trade on the tender, but other bidders stay anonymous.
  const messages = raw.map((m) => ({
    _id: m._id,
    body: m.body,
    fromAdmin: m.fromAdmin,
    createdAt: m.createdAt,
    readAt: m.readAt,
    mine: String(m.senderId?._id) === user.id,
    senderName: m.fromAdmin ? "MMD Construction" : String(m.senderId?._id) === user.id ? (m.senderId?.name ?? "You") : "Another bidder",
  }));
  return ok(messages);
});

export const POST = route(async (req, ctx: Ctx) => {
  const user = await requireCustomer();
  const projectId = assertId((await ctx.params).projectId);
  await assertProjectAccess(user, projectId);
  await rateLimit(`msg:${user.id}`, 30, 10 * 60);
  const { body } = await parseBody(req, z.object({ body: z.string().trim().min(1, "Message cannot be empty").max(5000) }));
  const msg = await Message.create({ projectId, senderId: user.id, recipientId: null, fromAdmin: false, body });
  await notifyNewMessage({ projectId, fromAdmin: false, senderName: user.name, body });
  return ok({ _id: msg._id, body, fromAdmin: false, createdAt: msg.createdAt, readAt: null, mine: true, senderName: user.name }, 201);
});
