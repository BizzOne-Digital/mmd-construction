import { route, ok, requireAdmin, parseBody } from "@/lib/api";
import { portfolioSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/utils";
import { PortfolioProject } from "@/models";

import { uniquePortfolioSlug as uniqueSlug } from "@/lib/slug";

export const GET = route(async () => {
  await requireAdmin();
  return ok(await PortfolioProject.find().sort({ displayOrder: 1, createdAt: -1 }).lean());
});

export const POST = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, portfolioSchema);
  const slug = await uniqueSlug(slugify(input.slug || input.title));
  const count = await PortfolioProject.countDocuments();
  const doc = await PortfolioProject.create({ ...input, slug, displayOrder: input.displayOrder || count });
  invalidate("projects");
  await audit(user, "create", "portfolio", String(doc._id), input.title);
  return ok(doc, 201);
});
