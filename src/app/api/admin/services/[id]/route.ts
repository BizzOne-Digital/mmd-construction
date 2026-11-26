import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { serviceSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { deleteUnreferenced } from "@/lib/media";
import { slugify } from "@/lib/utils";
import { Service } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = route(async (req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const input = await parseBody(req, serviceSchema);
  const prev = await Service.findById(id).select("image").lean<{ image?: string }>();
  if (!prev) throw new ApiError(404, "Service not found.");
  const doc = await Service.findByIdAndUpdate(id, { $set: { ...input, slug: slugify(input.slug || input.title) } }, { returnDocument: "after" }).lean();
  invalidate("services");
  if (prev.image && prev.image !== input.image) await deleteUnreferenced([prev.image]);
  await audit(user, "update", "service", id, input.title);
  return ok(doc);
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const doc = await Service.findByIdAndDelete(id).lean<{ title: string; image?: string }>();
  if (!doc) throw new ApiError(404, "Service not found.");
  invalidate("services");
  if (doc.image) await deleteUnreferenced([doc.image]);
  await audit(user, "delete", "service", id, doc.title);
  return ok({ deleted: true });
});
