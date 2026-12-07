import { route, ok, requireCustomer, parseBody, ApiError } from "@/lib/api";
import { fileInitSchema } from "@/lib/validation";
import { assertProjectAccess } from "@/lib/permissions";
import { initPrivateUpload } from "@/lib/private-files";
import { rateLimit } from "@/lib/rate-limit";

/** Trades upload bid attachments (documents only). Files are private to the trade and MMD admins. */
export const POST = route(async (req) => {
  const user = await requireCustomer();
  const input = await parseBody(req, fileInitSchema);
  if (input.kind !== "document") throw new ApiError(415, "Please attach your bid as a document (PDF, Word, Excel).");
  await assertProjectAccess(user, input.projectId);
  await rateLimit(`bidfile:${user.id}`, 20, 60 * 60);
  return ok(await initPrivateUpload(input, user.id, true), 201);
});
