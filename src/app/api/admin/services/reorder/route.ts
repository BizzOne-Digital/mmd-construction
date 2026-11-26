import { route, ok, requireAdmin, parseBody } from "@/lib/api";
import { reorderSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { Service } from "@/models";

export const POST = route(async (req) => {
  await requireAdmin();
  const { ids } = await parseBody(req, reorderSchema);
  await Service.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { displayOrder: i } } } })));
  invalidate("services");
  return ok({ reordered: true });
});
