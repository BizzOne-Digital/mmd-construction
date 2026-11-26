"use client";

import { toast } from "sonner";
import { Copy, ShieldCheck } from "lucide-react";

export type AccessLink = { link: string; type: "invite" | "reset"; emailed: boolean; expiresInHours: number };

/** Shows a one-time secure setup/reset link so admins can share it when SMTP isn't configured. */
export function AccessLinkNotice({ access }: { access: AccessLink }) {
  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold text-emerald-800">
        <ShieldCheck className="size-4" /> {access.type === "invite" ? "Account setup link created" : "Password reset link created"}
      </p>
      <p className="mt-1 text-emerald-900/80">
        {access.emailed
          ? "The link was emailed to the customer."
          : "Email is not configured, so share this link with the customer directly through a secure channel."}{" "}
        It expires in {access.expiresInHours} hours and can only be used once.
      </p>
      <div className="mt-3 flex gap-2">
        <input readOnly value={access.link} className="field !bg-white font-mono text-xs" aria-label="Secure access link" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="btn-navy !px-3 !py-2" onClick={() => navigator.clipboard.writeText(access.link).then(() => toast.success("Link copied"))} aria-label="Copy link">
          <Copy className="size-4" />
        </button>
      </div>
    </div>
  );
}
