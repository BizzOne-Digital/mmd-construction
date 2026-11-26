import "server-only";
import { PortfolioProject } from "@/models";

export async function uniquePortfolioSlug(base: string, excludeId?: string) {
  const root = base || "project";
  let slug = root;
  for (let i = 2; await PortfolioProject.exists(excludeId ? { slug, _id: { $ne: excludeId } } : { slug }); i++) slug = `${root}-${i}`;
  return slug;
}
