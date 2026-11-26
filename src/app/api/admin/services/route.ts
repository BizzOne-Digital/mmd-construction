import { route, ok, requireAdmin, parseBody } from "@/lib/api";
import { serviceSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/utils";
import { Service } from "@/models";

export const GET = route(async () => {
  await requireAdmin();
  return ok(await Service.find().sort({ displayOrder: 1, createdAt: 1 }).lean());
});

export const POST = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, serviceSchema);
  const slug = slugify(input.slug || input.title);
  const doc = await Service.create({ ...input, slug });
  invalidate("services");
  await audit(user, "create", "service", String(doc._id), input.title);
  return ok(doc, 201);
});
