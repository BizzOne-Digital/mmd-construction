import { route, ok, parseBody, getIp, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { inquirySchema } from "@/lib/validation";
import { sha256 } from "@/lib/session";
import { sendMail, adminNotificationEmail } from "@/lib/email";
import { appUrl } from "@/lib/env";
import { Inquiry } from "@/models";

export const POST = route(async (req) => {
  const ip = getIp(req);
  await rateLimit(`inquiry:${ip}`, 5, 60 * 60);
  const input = await parseBody(req, inquirySchema);

  // Bots typically submit instantly; people take longer than 3 seconds to complete the form.
  if (input.startedAt && Date.now() - input.startedAt < 3000) throw new ApiError(400, "Please take a moment to complete the form.");

  const fingerprint = sha256(`${input.email}|${input.description.toLowerCase().replace(/\s+/g, " ")}`);
  const duplicate = await Inquiry.exists({ fingerprint, createdAt: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } });
  if (duplicate) return ok({ duplicate: true, message: "We have already received this inquiry. Our team will be in touch shortly." });

  const expected = input.expectedStartDate ? new Date(input.expectedStartDate) : null;
  const inquiry = await Inquiry.create({
    fullName: input.fullName,
    companyName: input.companyName,
    email: input.email,
    phone: input.phone,
    projectType: input.projectType,
    requiredService: input.requiredService,
    projectLocation: input.projectLocation,
    estimatedBudget: input.estimatedBudget,
    expectedStartDate: expected && !Number.isNaN(expected.getTime()) ? expected : null,
    description: input.description,
    fingerprint,
    ip,
  });

  // The inquiry is saved first; email is optional and never changes the result.
  const to = adminNotificationEmail();
  if (to) {
    await sendMail({
      to,
      replyTo: input.email,
      subject: `New quote request: ${input.projectType} - ${input.requiredService}`,
      text: [
        `New inquiry from ${input.fullName}${input.companyName ? ` (${input.companyName})` : ""}`,
        `Email: ${input.email}`,
        `Phone: ${input.phone}`,
        `Project type: ${input.projectType}`,
        `Service: ${input.requiredService}`,
        `Location: ${input.projectLocation}`,
        input.estimatedBudget ? `Budget: ${input.estimatedBudget}` : "",
        input.expectedStartDate ? `Expected start: ${input.expectedStartDate}` : "",
        "",
        input.description,
        "",
        `View in Admin Portal: ${appUrl()}/admin/inquiries?id=${inquiry._id}`,
      ].join("\n"),
    });
  }
  return ok({ id: String(inquiry._id) }, 201);
});
