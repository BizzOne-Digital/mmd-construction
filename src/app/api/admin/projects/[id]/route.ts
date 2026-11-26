import { route, ok, requireAdmin, parseBody, assertId, ApiError } from "@/lib/api";
import { portfolioSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { deleteUnreferenced } from "@/lib/media";
import { slugify } from "@/lib/utils";
import { PortfolioProject } from "@/models";
import { uniquePortfolioSlug as uniqueSlug } from "@/lib/slug";

type Ctx = { params: Promise<{ id: string }> };
type Prev = { coverImage?: string; gallery?: string[]; title: string };

export const PUT = route(async (req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const input = await parseBody(req, portfolioSchema);
  const prev = await PortfolioProject.findById(id).select("coverImage gallery title").lean<Prev>();
  if (!prev) throw new ApiError(404, "Project not found.");
  const slug = await uniqueSlug(slugify(input.slug || input.title), id);
  // Real projects replace demo content: once edited, a record is no longer flagged as demo.
  const doc = await PortfolioProject.findByIdAndUpdate(id, { $set: { ...input, slug, isDemo: false } }, { returnDocument: "after" }).lean();
  invalidate("projects");
  await deleteUnreferenced([prev.coverImage ?? "", ...(prev.gallery ?? [])]);
  await audit(user, "update", "portfolio", id, input.title);
  return ok(doc);
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  const user = await requireAdmin();
  const id = assertId((await ctx.params).id);
  const doc = await PortfolioProject.findByIdAndDelete(id).lean<Prev>();
  if (!doc) throw new ApiError(404, "Project not found.");
  invalidate("projects");
  await deleteUnreferenced([doc.coverImage ?? "", ...(doc.gallery ?? [])]);
  await audit(user, "delete", "portfolio", id, doc.title);
  return ok({ deleted: true });
});
