import "server-only";
import { PageContent, PortfolioProject, Service, SiteSettings, StoredUpload } from "@/models";
import { collectUploadUrls } from "./uploads";

/** Returns every /api/uploads URL currently referenced by website content. */
export async function referencedUploadUrls() {
  const [pages, services, projects, settings] = await Promise.all([
    PageContent.find().select("sections").lean(),
    Service.find().select("image").lean(),
    PortfolioProject.find().select("coverImage gallery").lean(),
    SiteSettings.find().select("logo logoLight seoSettings").lean(),
  ]);
  return collectUploadUrls([pages, services, projects, settings]);
}

function parseUrl(url: string) {
  const m = url.match(/^\/api\/uploads\/([a-z]+)\/([\w.-]+)$/);
  return m ? { folder: m[1], filename: m[2] } : null;
}

/**
 * Deletes previously-used images only once the updated record is saved and nothing else references them.
 * Safe to call with any list of candidate URLs (non-upload URLs are ignored).
 */
export async function deleteUnreferenced(candidates: Iterable<string>) {
  const list = [...new Set(candidates)].filter((u) => parseUrl(u));
  if (!list.length) return 0;
  const refs = await referencedUploadUrls();
  let removed = 0;
  for (const url of list) {
    if (refs.has(url)) continue;
    const p = parseUrl(url)!;
    const r = await StoredUpload.deleteOne({ folder: p.folder, filename: p.filename });
    removed += r.deletedCount ?? 0;
  }
  return removed;
}
