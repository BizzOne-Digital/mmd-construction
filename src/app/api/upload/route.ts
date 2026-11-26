import { route, requireAdmin, ApiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { generateFilename, IMAGE_TYPES, isUploadFolder, MAX_IMAGE_BYTES, sniffImage } from "@/lib/uploads";
import { StoredUpload } from "@/models";

/** Admin-only public image upload. The binary is stored in MongoDB so uploads survive serverless redeploys. */
export const POST = route(async (req) => {
  const user = await requireAdmin();
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_IMAGE_BYTES + 64 * 1024) throw new ApiError(413, "Image must be 8 MB or smaller.");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new ApiError(400, "Invalid upload request.");
  }
  const file = form.get("file");
  const folder = String(form.get("folder") ?? "");
  if (!isUploadFolder(folder)) throw new ApiError(400, "Invalid upload folder.");
  if (!(file instanceof File)) throw new ApiError(400, "No file received.");
  if (!IMAGE_TYPES[file.type]) throw new ApiError(415, "Only JPEG, PNG, WebP, or GIF images are allowed.");
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) throw new ApiError(413, "Image must be 8 MB or smaller.");

  const buf = Buffer.from(await file.arrayBuffer());
  const detected = sniffImage(buf);
  if (!detected || detected !== file.type) throw new ApiError(415, "The file content does not match a supported image type.");

  const filename = generateFilename(IMAGE_TYPES[detected]);
  await StoredUpload.create({
    folder,
    filename,
    originalName: file.name.slice(0, 200),
    mimeType: detected,
    size: buf.length,
    data: buf,
    visibility: "public",
    uploadedBy: user.id,
  });
  await audit(user, "upload", "media", `${folder}/${filename}`, file.name.slice(0, 120));
  return Response.json(
    { success: true, url: `/api/uploads/${folder}/${filename}`, filename, size: buf.length, folder },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
});
