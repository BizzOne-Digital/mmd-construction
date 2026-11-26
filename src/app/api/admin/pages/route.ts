import { route, ok, requireAdmin } from "@/lib/api";
import { PAGE_DEFS } from "@/config/page-fields";
import { PageContent } from "@/models";

export const GET = route(async () => {
  await requireAdmin();
  const docs = await PageContent.find().select("slug updatedAt").lean<{ slug: string; updatedAt: Date }[]>();
  const updated = Object.fromEntries(docs.map((d) => [d.slug, d.updatedAt]));
  return ok(
    Object.values(PAGE_DEFS).map((p) => ({ slug: p.slug, title: p.title, path: p.path, sections: p.sections.length, updatedAt: updated[p.slug] ?? null })),
  );
});
