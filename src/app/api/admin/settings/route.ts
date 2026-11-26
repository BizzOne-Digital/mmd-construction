import { route, ok, requireAdmin, parseBody } from "@/lib/api";
import { settingsSchema } from "@/lib/validation";
import { invalidate } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { collectUploadUrls } from "@/lib/uploads";
import { deleteUnreferenced } from "@/lib/media";
import { DEFAULT_PRIVACY_POLICY, DEFAULT_PRIVATE_CONTACT, DEFAULT_SITE, DEFAULT_TERMS } from "@/config/site";
import { SiteSettings } from "@/models";

export const GET = route(async () => {
  await requireAdmin();
  const s = await SiteSettings.findOne({ key: "global" }).lean<Record<string, unknown>>();
  return ok({
    ...DEFAULT_SITE,
    privateContact: DEFAULT_PRIVATE_CONTACT,
    ...(s ?? {}),
    policies: {
      privacy: (s?.policies as { privacy?: string })?.privacy || DEFAULT_PRIVACY_POLICY,
      terms: (s?.policies as { terms?: string })?.terms || DEFAULT_TERMS,
      reviewed: Boolean((s?.policies as { reviewed?: boolean })?.reviewed),
    },
  });
});

export const PUT = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, settingsSchema);
  const prev = await SiteSettings.findOne({ key: "global" }).select("logo logoLight seoSettings").lean();
  await SiteSettings.updateOne({ key: "global" }, { $set: { ...input, key: "global" } }, { upsert: true });
  invalidate("settings");
  await deleteUnreferenced(collectUploadUrls(prev));
  await audit(user, "update", "settings", "global", "Updated site settings");
  return ok({ saved: true });
});
