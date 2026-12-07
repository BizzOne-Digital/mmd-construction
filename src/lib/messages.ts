import "server-only";
import mongoose from "mongoose";
import { CustomerProject, Message } from "@/models";
import { sendMail, adminNotificationEmail } from "./email";
import { appUrl } from "./env";

/** Thread summaries (one thread per project) with last message and unread counts for the viewer. */
export async function threadSummaries(projectIds: unknown[] | null, viewer: "admin" | "customer") {
  const match: Record<string, unknown> = {};
  if (projectIds) match.projectId = { $in: projectIds.map((id) => new mongoose.Types.ObjectId(String(id))) };
  const unreadFromAdmin = viewer === "customer";
  const rows = await Message.aggregate<{ _id: unknown; last: { body: string; createdAt: Date; fromAdmin: boolean }; unread: number; count: number }>([
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$projectId",
        last: { $first: { body: "$body", createdAt: "$createdAt", fromAdmin: "$fromAdmin" } },
        count: { $sum: 1 },
        unread: { $sum: { $cond: [{ $and: [{ $eq: ["$fromAdmin", unreadFromAdmin] }, { $eq: ["$readAt", null] }] }, 1, 0] } },
      },
    },
    { $sort: { "last.createdAt": -1 } },
  ]);
  return rows;
}

export async function notifyNewMessage(opts: { projectId: string; fromAdmin: boolean; senderName: string; body: string; recipients?: { email: string; name: string }[] }) {
  const project = await CustomerProject.findById(opts.projectId).select("title").lean<{ title: string }>();
  const title = project?.title ?? "the tender";
  if (opts.fromAdmin) {
    for (const r of opts.recipients ?? []) {
      await sendMail({
        to: r.email,
        subject: `New answer on tender: ${title}`,
        text: `Hello ${r.name},\n\nMMD Construction posted a new message on the tender ${title}.\n\nSign in to read and reply: ${appUrl()}/portal/messages?project=${opts.projectId}\n\nMMD Construction`,
      });
    }
  } else {
    const to = adminNotificationEmail();
    if (to) {
      await sendMail({
        to,
        subject: `Trade question: ${title}`,
        text: `${opts.senderName} sent a message about ${title}:\n\n${opts.body}\n\nReply in the Admin Portal: ${appUrl()}/admin/messages?project=${opts.projectId}`,
      });
    }
  }
}
