"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { KeyRound, Save } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { passwordRule } from "@/lib/validation";
import { FormField, Panel, SkeletonRows, Spinner } from "@/components/ui/kit";
import { formatDateTime } from "@/lib/utils";

type Profile = { name: string; email: string; companyName?: string; phone?: string; contactPreference?: "email" | "phone"; lastLoginAt?: string; createdAt?: string };

/** Profile + secure password change (requires current password). Shared by admin and customer portals. */
export function ProfileForms({ endpoint, showPreferences }: { endpoint: string; showPreferences?: boolean }) {
  const { data, loading } = useApi<Profile>(endpoint);
  const [p, setP] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize the editable form from loaded server data
    if (data) setP(data);
  }, [data]);

  const pw = useForm<{ currentPassword: string; newPassword: string; confirm: string }>({
    resolver: zodResolver(
      z
        .object({ currentPassword: z.string().min(1, "Enter your current password"), newPassword: passwordRule, confirm: z.string() })
        .refine((v) => v.newPassword === v.confirm, { message: "Passwords do not match", path: ["confirm"] }),
    ),
  });

  if (loading || !p) return <SkeletonRows rows={6} />;

  async function saveProfile() {
    if (!p) return;
    setSaving(true);
    try {
      await api(endpoint, { method: "PUT", body: { name: p.name, companyName: p.companyName ?? "", phone: p.phone ?? "", contactPreference: p.contactPreference ?? "email" } });
      toast.success("Profile updated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const changePassword = pw.handleSubmit(async (v) => {
    try {
      await api("/api/auth/password", { body: { currentPassword: v.currentPassword, newPassword: v.newPassword } });
      toast.success("Password changed");
      pw.reset();
    } catch (e) {
      toast.error((e as Error).message);
    }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Profile Information">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="pf-name" className="sm:col-span-2">
            <input id="pf-name" className="field" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
          </FormField>
          <FormField label="Email" htmlFor="pf-email" hint="(contact MMD Construction to change)" className="sm:col-span-2">
            <input id="pf-email" className="field bg-mist" value={p.email} readOnly />
          </FormField>
          <FormField label="Company" htmlFor="pf-company">
            <input id="pf-company" className="field" value={p.companyName ?? ""} onChange={(e) => setP({ ...p, companyName: e.target.value })} />
          </FormField>
          <FormField label="Phone" htmlFor="pf-phone">
            <input id="pf-phone" className="field" value={p.phone ?? ""} onChange={(e) => setP({ ...p, phone: e.target.value })} />
          </FormField>
          {showPreferences && (
            <FormField label="Preferred contact method" htmlFor="pf-pref" className="sm:col-span-2">
              <select id="pf-pref" className="field" value={p.contactPreference ?? "email"} onChange={(e) => setP({ ...p, contactPreference: e.target.value as "email" | "phone" })}>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
              </select>
            </FormField>
          )}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">Last sign-in: {formatDateTime(p.lastLoginAt)}</p>
          <button className="btn-red !py-2" onClick={saveProfile} disabled={saving || p.name.trim().length < 2}>
            {saving ? <Spinner /> : <Save className="size-4" />} Save profile
          </button>
        </div>
      </Panel>
      <Panel title="Change Password">
        <form onSubmit={changePassword} className="space-y-4" noValidate>
          <FormField label="Current password" htmlFor="pw-current" error={pw.formState.errors.currentPassword?.message}>
            <input id="pw-current" type="password" autoComplete="current-password" className="field" {...pw.register("currentPassword")} />
          </FormField>
          <FormField label="New password" htmlFor="pw-new" error={pw.formState.errors.newPassword?.message}>
            <input id="pw-new" type="password" autoComplete="new-password" className="field" {...pw.register("newPassword")} />
          </FormField>
          <FormField label="Confirm new password" htmlFor="pw-confirm" error={pw.formState.errors.confirm?.message}>
            <input id="pw-confirm" type="password" autoComplete="new-password" className="field" {...pw.register("confirm")} />
          </FormField>
          <button className="btn-navy !py-2" disabled={pw.formState.isSubmitting}>
            {pw.formState.isSubmitting ? <Spinner /> : <KeyRound className="size-4" />} Update password
          </button>
        </form>
      </Panel>
    </div>
  );
}
