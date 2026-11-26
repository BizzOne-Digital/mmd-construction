import { route, ok, requireAdmin, parseBody, pageParams, ApiError } from "@/lib/api";
import { documentSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { DOC_CATEGORIES } from "@/config/site";
import { PrivateFile, ProjectDocument } from "@/models";

export const GET = route(async (req) => {
  await requireAdmin();
  const url = new URL(req.url);
  const filter: Record<string, unknown> = {};
  const projectId = url.searchParams.get("projectId") ?? "";
  const category = url.searchParams.get("category") ?? "";
  if (/^[a-f0-9]{24}$/i.test(projectId)) filter.projectId = projectId;
  if ((DOC_CATEGORIES as readonly string[]).includes(category)) filter.category = category;
  const { page, limit, skip } = pageParams(url, 20);
  const [items, total] = await Promise.all([
    ProjectDocument.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("projectId", "title").lean(),
    ProjectDocument.countDocuments(filter),
  ]);
  return ok({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const POST = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, documentSchema);
  const file = await PrivateFile.findOne({ _id: input.fileId, projectId: input.projectId, complete: true }).lean<{
    _id: unknown; filename: string; mimeType: string; size: number;
  }>();
  if (!file) throw new ApiError(400, "The uploaded file could not be found. Please upload again.");
  const doc = await ProjectDocument.create({
    projectId: input.projectId,
    title: input.title,
    category: input.category,
    storageId: file._id,
    filename: file.filename,
    mimeType: file.mimeType,
    size: file.size,
    uploadedBy: user.id,
  });
  await PrivateFile.updateOne({ _id: file._id }, { $set: { kind: "document" } });
  await audit(user, "create", "document", String(doc._id), input.title);
  return ok(doc, 201);
});
