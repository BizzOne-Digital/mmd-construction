"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Lock, Save } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { FormField, PageHeader, Panel, SkeletonRows, Spinner, Toggle } from "@/components/ui/kit";
import { LocalImageField } from "@/components/admin/LocalImageField";

type Settings = {
  companyName: string; logo: string; logoLight: string; phone: string; email: string; address: string; serviceArea: string;
  socialLinks: { linkedin?: string; facebook?: string; instagram?: string; youtube?: string };
  privateContact: { name?: string; email?: string; phone?: string; showPublicly?: boolean };
  headerSettings: { ctaLabel?: string; showPortalLink?: boolean };
  footerSettings: { intro?: string; tagline?: string };
  seoSettings: { defaultTitle?: string; defaultDescription?: string; ogImage?: string };
  policies: { privacy?: string; terms?: string; reviewed?: boolean };
};

export default function SettingsAdmin() {
  const { data, loading } = useApi<Settings>("/api/admin/settings");
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (data) setS(structuredClone(data));
  }, [data]);

  if (loading || !s) return <SkeletonRows rows={10} />;

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS({ ...s, [k]: v });

  async function save() {
    if (!s) return;
    setSaving(true);
    try {
      await api("/api/admin/settings", {
        method: "PUT",
        body: {
          companyName: s.companyName,
          logo: s.logo,
          logoLight: s.logoLight,
          phone: s.phone,
          email: s.email,
          address: s.address,
          serviceArea: s.serviceArea,
          socialLinks: { linkedin: s.socialLinks.linkedin ?? "", facebook: s.socialLinks.facebook ?? "", instagram: s.socialLinks.instagram ?? "", youtube: s.socialLinks.youtube ?? "" },
          privateContact: { name: s.privateContact.name ?? "", email: s.privateContact.email ?? "", phone: s.privateContact.phone ?? "", showPublicly: Boolean(s.privateContact.showPublicly) },
          headerSettings: { ctaLabel: s.headerSettings.ctaLabel || "Let's Discuss Your Project", showPortalLink: s.headerSettings.showPortalLink !== false },
          footerSettings: { intro: s.footerSettings.intro ?? "", tagline: s.footerSettings.tagline ?? "" },
          seoSettings: { defaultTitle: s.seoSettings.defaultTitle ?? "", defaultDescription: s.seoSettings.defaultDescription ?? "", ogImage: s.seoSettings.ogImage ?? "" },
          policies: { privacy: s.policies.privacy ?? "", terms: s.policies.terms ?? "", reviewed: Boolean(s.policies.reviewed) },
        },
      });
      toast.success("Settings saved", { description: "The website header, footer, and contact details are updated." });
    } catch (e) {
      toast.error("Could not save settings", { description: (e as Error).message });
    } finally {
      setSaving(false);
    }
  }

  const input = (id: string, label: string, value: string | undefined, onChange: (v: string) => void, type = "text", className?: string) => (
    <FormField label={label} htmlFor={id} className={className}>
      <input id={id} type={type} className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
    </FormField>
  );

  return (
    <>
      <PageHeader
        title="Site Settings"
        description="Company details, branding, header/footer, social links, SEO defaults, and policies."
        actions={
          <button className="btn-red !py-2" onClick={save} disabled={saving}>
            {saving ? <Spinner /> : <Save className="size-4" />} Save settings
          </button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Company & Public Contact">
          <div className="grid gap-4 sm:grid-cols-2">
            {input("s-name", "Company name", s.companyName, (v) => set("companyName", v), "text", "sm:col-span-2")}
            {input("s-phone", "Public phone", s.phone, (v) => set("phone", v))}
            {input("s-email", "Public email", s.email, (v) => set("email", v), "email")}
            {input("s-address", "Office address", s.address, (v) => set("address", v), "text", "sm:col-span-2")}
            {input("s-area", "Service area", s.serviceArea, (v) => set("serviceArea", v), "text", "sm:col-span-2")}
          </div>
        </Panel>

        <Panel title="Private Contact" actions={<Lock className="size-4 text-muted" />}>
          <p className="mb-4 text-xs text-muted">Kept private unless the client approves public display.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {input("pc-name", "Contact name", s.privateContact.name, (v) => set("privateContact", { ...s.privateContact, name: v }))}
            {input("pc-phone", "Direct phone", s.privateContact.phone, (v) => set("privateContact", { ...s.privateContact, phone: v }))}
            {input("pc-email", "Direct email", s.privateContact.email, (v) => set("privateContact", { ...s.privateContact, email: v }), "email", "sm:col-span-2")}
            <div className="sm:col-span-2">
              <Toggle
                checked={Boolean(s.privateContact.showPublicly)}
                onChange={(v) => set("privateContact", { ...s.privateContact, showPublicly: v })}
                label="Display publicly (client approved)"
                description="Shows the direct contact name and phone on the Contact page and footer."
              />
            </div>
          </div>
        </Panel>

        <Panel title="Branding">
          <div className="grid gap-4 sm:grid-cols-2">
            <LocalImageField label="Header logo (original)" folder="misc" value={s.logo} onChange={(v) => set("logo", v)} aspect="aspect-[3/1]" hint="Upload the original client logo. It is displayed without changes." />
            <LocalImageField label="Footer logo (high contrast)" folder="misc" value={s.logoLight} onChange={(v) => set("logoLight", v)} aspect="aspect-[3/1]" hint="Optional light version for the dark footer." />
          </div>
        </Panel>

        <Panel title="Header & Footer">
          <div className="space-y-4">
            {input("h-cta", "Header button label", s.headerSettings.ctaLabel, (v) => set("headerSettings", { ...s.headerSettings, ctaLabel: v }))}
            <Toggle checked={s.headerSettings.showPortalLink !== false} onChange={(v) => set("headerSettings", { ...s.headerSettings, showPortalLink: v })} label="Show Trade Portal link in header" />
            <FormField label="Footer introduction" htmlFor="f-intro">
              <textarea id="f-intro" rows={3} className="field" value={s.footerSettings.intro ?? ""} onChange={(e) => set("footerSettings", { ...s.footerSettings, intro: e.target.value })} />
            </FormField>
          </div>
        </Panel>

        <Panel title="Social Media Links">
          <p className="mb-4 text-xs text-muted">Icons only appear on the website when a valid link is provided.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["linkedin", "facebook", "instagram", "youtube"] as const).map((k) =>
              input(`soc-${k}`, k[0].toUpperCase() + k.slice(1), s.socialLinks[k], (v) => set("socialLinks", { ...s.socialLinks, [k]: v }), "url"),
            )}
          </div>
        </Panel>

        <Panel title="Default SEO">
          <div className="space-y-4">
            {input("seo-title", "Default title", s.seoSettings.defaultTitle, (v) => set("seoSettings", { ...s.seoSettings, defaultTitle: v }))}
            <FormField label="Default description" htmlFor="seo-desc">
              <textarea id="seo-desc" rows={3} className="field" value={s.seoSettings.defaultDescription ?? ""} onChange={(e) => set("seoSettings", { ...s.seoSettings, defaultDescription: e.target.value })} />
            </FormField>
            <LocalImageField label="Social sharing image (1200×630)" folder="misc" value={s.seoSettings.ogImage ?? ""} onChange={(v) => set("seoSettings", { ...s.seoSettings, ogImage: v })} aspect="aspect-[1200/630]" />
          </div>
        </Panel>

        <Panel title="Policies" className="xl:col-span-2">
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Draft policy text is provided for convenience and must be reviewed by the client (and legal counsel if needed) before publishing.
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <FormField label="Privacy Policy" htmlFor="pol-privacy">
              <textarea id="pol-privacy" rows={14} className="field font-mono text-xs" value={s.policies.privacy ?? ""} onChange={(e) => set("policies", { ...s.policies, privacy: e.target.value })} />
            </FormField>
            <FormField label="Terms of Use" htmlFor="pol-terms">
              <textarea id="pol-terms" rows={14} className="field font-mono text-xs" value={s.policies.terms ?? ""} onChange={(e) => set("policies", { ...s.policies, terms: e.target.value })} />
            </FormField>
          </div>
          <div className="mt-4">
            <Toggle checked={Boolean(s.policies.reviewed)} onChange={(v) => set("policies", { ...s.policies, reviewed: v })} label="Policies reviewed and approved by client" description="Removes the draft notice from the public policy pages." />
          </div>
        </Panel>
      </div>
    </>
  );
}
