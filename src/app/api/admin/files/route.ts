import { route, ok, requireAdmin, parseBody, ApiError } from "@/lib/api";
import { fileInitSchema } from "@/lib/validation";
import { initPrivateUpload } from "@/lib/private-files";
import { CustomerProject } from "@/models";

/**
 * Starts a chunked private upload. Each chunk is sent separately (below serverless body limits)
 * and stored in MongoDB, so large documents work on Vercel without touching the filesystem.
 */
export const POST = route(async (req) => {
  const user = await requireAdmin();
  const input = await parseBody(req, fileInitSchema);
  if (!(await CustomerProject.exists({ _id: input.projectId }))) throw new ApiError(404, "Tender not found.");
  return ok(await initPrivateUpload(input, user.id), 201);
});
