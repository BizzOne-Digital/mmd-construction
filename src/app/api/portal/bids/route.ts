import { route, ok, requireCustomer, parseBody, ApiError } from "@/lib/api";
import { bidSchema } from "@/lib/validation";
import { assertProjectAccess } from "@/lib/permissions";
import { rateLimit } from "@/lib/rate-limit";
import { sendMail, adminNotificationEmail } from "@/lib/email";
import { appUrl } from "@/lib/env";
import { formatMoney } from "@/lib/utils";
import { deletePrivateFile } from "@/lib/private-files";
import { Bid, CustomerProject, PrivateFile, User } from "@/models";

/** The signed-in trade's own bids. */
export const GET = route(async () => {
  const user = await requireCustomer();
  const bids = await Bid.find({ tradeId: user.id })
    .sort({ updatedAt: -1 })
    .populate("projectId", "title status bidDueDate location")
    .select("projectId amount notes fileId filename status submittedAt updatedAt")
    .lean();
  return ok(bids.filter((b) => b.projectId));
});

/** Submit or revise a bid while the tender is open and before the closing date. */
export const POST = route(async (req) => {
  const user = await requireCustomer();
  const input = await parseBody(req, bidSchema);
  await assertProjectAccess(user, input.projectId);
  await rateLimit(`bid:${user.id}`, 20, 60 * 60);

  const tender = await CustomerProject.findById(input.projectId).select("title status bidDueDate").lean<{ title: string; status: string; bidDueDate: Date | null }>();
  if (!tender) throw new ApiError(404, "Tender not found.");
  if (tender.status !== "Open for Bids") throw new ApiError(409, "This tender is no longer accepting bids.");
  if (tender.bidDueDate && new Date(tender.bidDueDate).getTime() < Date.now()) throw new ApiError(409, "The bid closing date has passed.");

  const existing = await Bid.findOne({ projectId: input.projectId, tradeId: user.id }).select("status fileId").lean<{ status: string; fileId: unknown }>();
  if (existing && existing.status !== "Submitted" && existing.status !== "Under Review") throw new ApiError(409, "This bid has already been reviewed and can no longer be changed.");

  let filename = "";
  if (input.fileId) {
    const f = await PrivateFile.findOne({ _id: input.fileId, uploadedBy: user.id, isBidFile: true, complete: true, projectId: input.projectId })
      .select("filename")
      .lean<{ filename: string }>();
    if (!f) throw new ApiError(400, "The attached file could not be found. Please upload it again.");
    filename = f.filename;
  }
  const profile = await User.findById(user.id).select("trade").lean<{ trade?: string }>();
  await Bid.updateOne(
    { projectId: input.projectId, tradeId: user.id },
    {
      $set: { amount: input.amount, notes: input.notes, fileId: input.fileId, filename, trade: profile?.trade ?? "", status: "Submitted", submittedAt: new Date() },
    },
    { upsert: true },
  );
  // Replacing the attachment removes the previous file.
  if (existing?.fileId && String(existing.fileId) !== String(input.fileId ?? "")) {
    await deletePrivateFile(String(existing.fileId));
  }

  const to = adminNotificationEmail();
  if (to) {
    await sendMail({
      to,
      subject: `${existing ? "Revised bid" : "New bid"}: ${tender.title}`,
      text: `${user.companyName || user.name}${profile?.trade ? ` (${profile.trade})` : ""} ${existing ? "revised their" : "submitted a"} bid of ${formatMoney(input.amount)} for ${tender.title}.\n\nReview bids in the Admin Portal: ${appUrl()}/admin/customer-projects/${input.projectId}`,
    });
  }
  return ok({ saved: true, revised: Boolean(existing) }, existing ? 200 : 201);
});
