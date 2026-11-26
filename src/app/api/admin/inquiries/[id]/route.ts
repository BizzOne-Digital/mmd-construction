import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { inquiryUpdateSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { Inquiry } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const doc = await Inquiry.findById(assertId((await ctx.params).id)).select("-fingerprint").lean();
  if (!doc) throw new ApiError(404, "Inquiry not found.");
  return ok(doc);
});

export const PATCH = route(async (req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const input = await parseBody(req, inquiryUpdateSchema);
  const update: Record<string, unknown> = {};
  if (input.status) update.$set = { ...(update.$set as object), status: input.status };
  if (input.followUpDate !== undefined) update.$set = { ...(update.$set as object), followUpDate: input.followUpDate };
  if (input.note) update.$push = { internalNotes: { body: input.note, authorName: user.name, createdAt: new Date() } };
  const doc = await Inquiry.findByIdAndUpdate(id, update, { returnDocument: "after" }).select("-fingerprint").lean();
  if (!doc) throw new ApiError(404, "Inquiry not found.");
  await audit(user, "update", "inquiry", id, input.status ? `Status: ${input.status}` : input.note ? "Added note" : "Updated follow-up");
  return ok(doc);
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const doc = await Inquiry.findByIdAndDelete(id).lean<{ fullName: string }>();
  if (!doc) throw new ApiError(404, "Inquiry not found.");
  await audit(user, "delete", "inquiry", id, doc.fullName);
  return ok({ deleted: true });
});
