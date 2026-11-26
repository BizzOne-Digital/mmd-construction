import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "./content";

const PAGE_PATHS: Record<string, string> = { home: "/", about: "/about", services: "/services", contact: "/contact" };
// Admin edits must appear on the next visit, so expire immediately instead of stale-while-revalidate.
const NOW = { expire: 0 };

/** On-demand invalidation of only the public content affected by an admin change. */
export function invalidate(kind: "settings" | "services" | "projects" | { page: string }) {
  if (kind === "settings") {
    revalidateTag(TAGS.settings, NOW);
    revalidatePath("/", "layout");
  } else if (kind === "services") {
    revalidateTag(TAGS.services, NOW);
    revalidatePath("/");
    revalidatePath("/services");
  } else if (kind === "projects") {
    revalidateTag(TAGS.projects, NOW);
    revalidatePath("/");
  } else {
    revalidateTag(TAGS.page(kind.page), NOW);
    if (PAGE_PATHS[kind.page]) revalidatePath(PAGE_PATHS[kind.page]);
  }
}
