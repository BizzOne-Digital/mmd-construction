import { route, ok, requireAdmin, parseBody, ApiError } from "@/lib/api";
import { defaultSections, HOME_DEFAULT_ORDER, PAGE_DEFS, type PageSlug } from "@/config/page-fields";
import { pageUpdateSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { collectUploadUrls } from "@/lib/uploads";
import { deleteUnreferenced } from "@/lib/media";
import { PageContent } from "@/models";

type Ctx = { params: Promise<{ slug: string }> };

function getDef(slug: string) {
  if (!(slug in PAGE_DEFS)) throw new ApiError(404, "Page not found.");
  return PAGE_DEFS[slug as PageSlug];
}

export const GET = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const def = getDef((await ctx.params).slug);
  const doc = await PageContent.findOne({ slug: def.slug }).lean<{
    sections?: Record<string, Record<string, string>>; sectionOrder?: string[]; hiddenSections?: string[]; seoTitle?: string; seoDescription?: string;
  }>();
  const defaults = defaultSections(def.slug);
  const sections: Record<string, Record<string, string>> = {};
  for (const key of Object.keys(defaults)) sections[key] = { ...defaults[key], ...(doc?.sections?.[key] ?? {}) };
  return ok({
    def,
    sections,
    sectionOrder: doc?.sectionOrder?.length ? doc.sectionOrder : def.slug === "home" ? HOME_DEFAULT_ORDER : [],
    hiddenSections: doc?.hiddenSections ?? [],
    seoTitle: doc?.seoTitle || def.seoTitle,
    seoDescription: doc?.seoDescription || def.seoDescription,
  });
});

export const PUT = route(async (req, ctx: Ctx) => {
  const user = await requireAdmin();
  const def = getDef((await ctx.params).slug);
  const input = await parseBody(req, pageUpdateSchema);

  // Only accept known sections/fields (structured editing - no arbitrary keys or HTML).
  const sections: Record<string, Record<string, string>> = {};
  for (const s of def.sections) {
    sections[s.key] = {};
    for (const f of s.fields) {
      const v = input.sections[s.key]?.[f.key];
      if (typeof v === "string") sections[s.key][f.key] = v;
    }
  }
  const orderable = def.sections.filter((s) => s.orderable).map((s) => s.key);
  const sectionOrder = (input.sectionOrder ?? []).filter((k) => orderable.includes(k));
  const hiddenSections = (input.hiddenSections ?? []).filter((k) => def.sections.some((s) => s.key === k && s.key !== "hero"));

  const previous = await PageContent.findOne({ slug: def.slug }).select("sections").lean();
  const oldUrls = collectUploadUrls(previous);
  await PageContent.updateOne(
    { slug: def.slug },
    { $set: { title: def.title, sections, sectionOrder, hiddenSections, seoTitle: input.seoTitle, seoDescription: input.seoDescription } },
    { upsert: true },
  );
  invalidate({ page: def.slug });
  await deleteUnreferenced(oldUrls);
  await audit(user, "update", "page", def.slug, `Updated ${def.title} page content`);
  return ok({ saved: true });
});
