import { route, ok, requireAdmin, pageParams, assertId, ApiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { referencedUploadUrls } from "@/lib/media";
import { isUploadFolder } from "@/lib/uploads";
import { StoredUpload } from "@/models";

type Row = { _id: unknown; folder: string; filename: string; originalName: string; mimeType: string; size: number; createdAt: Date };

export const GET = route(async (req) => {
  await requireAdmin();
  const url = new URL(req.url);
  const { page, limit, skip } = pageParams(url, 24);
  const folder = url.searchParams.get("folder") ?? "";
  const filter: Record<string, unknown> = { visibility: "public" };
  if (folder && isUploadFolder(folder)) filter.folder = folder;
  const [items, total, refs] = await Promise.all([
    StoredUpload.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("folder filename originalName mimeType size createdAt").lean<Row[]>(),
    StoredUpload.countDocuments(filter),
    referencedUploadUrls(),
  ]);
  return ok({
    items: items.map((i) => {
      const url = `/api/uploads/${i.folder}/${i.filename}`;
      return { ...i, url, inUse: refs.has(url) };
    }),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const DELETE = route(async (req) => {
  const user = await requireAdmin();
  const id = assertId(new URL(req.url).searchParams.get("id") ?? "");
  const doc = await StoredUpload.findById(id).select("folder filename").lean<{ folder: string; filename: string }>();
  if (!doc) throw new ApiError(404, "Image not found.");
  const url = `/api/uploads/${doc.folder}/${doc.filename}`;
  if ((await referencedUploadUrls()).has(url)) throw new ApiError(409, "This image is still used on the website. Replace it there first.");
  await StoredUpload.deleteOne({ _id: id });
  await audit(user, "delete", "media", url);
  return ok({ deleted: true });
});
