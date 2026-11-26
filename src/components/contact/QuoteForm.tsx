"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { inquirySchema, type InquiryInput } from "@/lib/validation";
import { api, ClientApiError } from "@/lib/client-api";
import { PROJECT_TYPES, REQUIRED_SERVICES } from "@/config/site";
import { cn } from "@/lib/utils";

export function QuoteForm({ successMessage }: { successMessage: string }) {
  const params = useSearchParams();
  const preselected = params.get("service") ?? "";
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { website: "", companyName: "", estimatedBudget: "", expectedStartDate: "" },
  });

  useEffect(() => {
    if ((REQUIRED_SERVICES as readonly string[]).includes(preselected)) setValue("requiredService", preselected as InquiryInput["requiredService"]);
  }, [preselected, setValue]);

  const onSubmit = async (values: InquiryInput) => {
    try {
      const res = await api<{ id?: string; duplicate?: boolean; message?: string }>("/api/inquiries", {
        body: { ...values, startedAt: startedAt ?? undefined },
      });
      const msg = res.duplicate ? res.message || successMessage : successMessage;
      setDone(msg);
      toast.success("Inquiry sent", { description: msg });
      reset();
    } catch (err) {
      if (err instanceof ClientApiError && err.details) {
        err.details.forEach((d) => setError(d.path as keyof InquiryInput, { message: d.message }));
      }
      toast.error("Your inquiry was not sent", {
        description: err instanceof Error ? err.message : "Please try again or call us directly.",
      });
    }
  };

  if (done) {
    return (
      <div role="status" className="flex flex-col items-center rounded-lg border border-emerald-200 bg-emerald-50 px-6 py-14 text-center">
        <CheckCircle2 className="size-14 text-emerald-600" aria-hidden />
        <h3 className="mt-4 font-display text-2xl font-extrabold text-navy-deep">Thank You</h3>
        <p className="mt-2 max-w-md text-ink/80">{done}</p>
        <button type="button" className="btn-outline mt-6" onClick={() => setDone(null)}>
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} onFocusCapture={() => startedAt ?? setStartedAt(Date.now())} noValidate className="grid gap-5 sm:grid-cols-2" aria-label="Request a quote">
      {/* Honeypot: hidden from people, attractive to bots */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <Field id="fullName" label="Full Name" required error={errors.fullName?.message}>
        <input id="fullName" autoComplete="name" className="field" aria-invalid={!!errors.fullName} {...register("fullName")} />
      </Field>
      <Field id="companyName" label="Company Name" error={errors.companyName?.message}>
        <input id="companyName" autoComplete="organization" className="field" {...register("companyName")} />
      </Field>
      <Field id="email" label="Email Address" required error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="phone" label="Phone Number" required error={errors.phone?.message}>
        <input id="phone" type="tel" autoComplete="tel" className="field" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field id="projectType" label="Project Type" required error={errors.projectType?.message}>
        <select id="projectType" className="field" defaultValue="" aria-invalid={!!errors.projectType} {...register("projectType")}>
          <option value="" disabled>
            Select project type
          </option>
          {PROJECT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id="requiredService" label="Required Service" required error={errors.requiredService?.message}>
        <select id="requiredService" className="field" defaultValue="" aria-invalid={!!errors.requiredService} {...register("requiredService")}>
          <option value="" disabled>
            Select a service
          </option>
          {REQUIRED_SERVICES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id="projectLocation" label="Project Location" required error={errors.projectLocation?.message} className="sm:col-span-2">
        <input id="projectLocation" placeholder="e.g. Vaughan, ON" className="field" aria-invalid={!!errors.projectLocation} {...register("projectLocation")} />
      </Field>
      <Field id="estimatedBudget" label="Estimated Budget" hint="Optional" error={errors.estimatedBudget?.message}>
        <input id="estimatedBudget" placeholder="e.g. $500K - $1M" className="field" {...register("estimatedBudget")} />
      </Field>
      <Field id="expectedStartDate" label="Expected Project Start Date" hint="Optional" error={errors.expectedStartDate?.message}>
        <input id="expectedStartDate" type="date" className="field" {...register("expectedStartDate")} />
      </Field>
      <Field id="description" label="Project Description" required error={errors.description?.message} className="sm:col-span-2">
        <textarea
          id="description"
          rows={6}
          placeholder="Tell us about the scope, size, timeline, and any key requirements."
          className="field resize-y"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
      </Field>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-ink/80">
          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-navy" aria-invalid={!!errors.consent} {...register("consent")} />
          <span>
            I consent to MMD Construction storing my information to respond to this inquiry, as described in the{" "}
            <Link href="/privacy-policy" className="font-semibold text-navy underline underline-offset-2">
              Privacy Policy
            </Link>
            . <span className="text-brand-red">*</span>
          </span>
        </label>
        {errors.consent && <p className="field-error">{errors.consent.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className="btn-red w-full px-10 py-4 sm:w-auto">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {isSubmitting ? "Sending..." : "Submit Quote Request"}
        </button>
        <p className="mt-3 text-xs text-muted">All projects are quoted individually. We do not share your information.</p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn(className)}>
      <label htmlFor={id} className="field-label">
        {label} {required && <span className="text-brand-red">*</span>}
        {hint && <span className="ml-1 text-xs font-normal text-muted">({hint})</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
