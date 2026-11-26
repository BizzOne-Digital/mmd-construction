"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, FormField, Modal, PageHeader, SkeletonRows, Spinner, Toggle, useConfirm } from "@/components/ui/kit";
import { LocalImageField } from "@/components/admin/LocalImageField";
import { ServiceIcon, SERVICE_ICONS } from "@/components/shared/Icons";
import { SafeImage } from "@/components/shared/SafeImage";

type Service = { _id: string; title: string; slug: string; shortDescription: string; description: string; features: string[]; image: string; icon: string; displayOrder: number; isActive: boolean };
const EMPTY: Omit<Service, "_id"> = { title: "", slug: "", shortDescription: "", description: "", features: [], image: "", icon: "hardhat", displayOrder: 0, isActive: true };

export default function ServicesAdmin() {
  const { data, loading, reload, setData } = useApi<Service[]>("/api/admin/services");
  const confirm = useConfirm();
  const [editing, setEditing] = useState<(Omit<Service, "_id"> & { _id?: string }) | null>(null);
  const [featuresText, setFeaturesText] = useState("");
  const [saving, setSaving] = useState(false);

  const open = (s?: Service) => {
    const v = s ? { ...s } : { ...EMPTY, displayOrder: data?.length ?? 0 };
    setEditing(v);
    setFeaturesText(v.features.join("\n"));
  };

  async function save() {
    if (!editing) return;
    setSaving(true);
    const { _id, ...body } = editing;
    const payload = { ...body, features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean) };
    try {
      await api(_id ? `/api/admin/services/${_id}` : "/api/admin/services", { method: _id ? "PUT" : "POST", body: payload });
      toast.success(_id ? "Service updated" : "Service created");
      setEditing(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(s: Service) {
    if (!(await confirm({ title: "Delete service?", message: `"${s.title}" will be removed from the website. This cannot be undone.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await api(`/api/admin/services/${s._id}`, { method: "DELETE" });
      toast.success("Service deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function toggle(s: Service) {
    try {
      const { _id, ...rest } = s;
      await api(`/api/admin/services/${_id}`, { method: "PUT", body: { ...rest, isActive: !s.isActive } });
      toast.success(s.isActive ? "Service hidden from website" : "Service enabled");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function move(i: number, dir: -1 | 1) {
    if (!data) return;
    const next = [...data];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setData(next);
    try {
      await api("/api/admin/services/reorder", { body: { ids: next.map((s) => s._id) } });
    } catch (e) {
      toast.error((e as Error).message);
      reload();
    }
  }

  return (
    <>
      <PageHeader
        title="Services"
        description="Manage service cards and the Services page. Order here controls display order."
        actions={
          <button type="button" className="btn-red !py-2" onClick={() => open()}>
            <Plus className="size-4" /> Add Service
          </button>
        }
      />
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No services yet" message="Run the seed script or add your first service." action={<button className="btn-navy !py-2" onClick={() => open()}>Add Service</button>} />
      ) : (
        <ul className="space-y-3">
          {data.map((s, i) => (
            <li key={s._id} className="flex flex-col gap-4 rounded-lg border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center">
              <div className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-md bg-mist sm:block">
                {s.image && <SafeImage src={s.image} alt="" fill sizes="128px" className="object-cover" />}
              </div>
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-mist text-navy">
                <ServiceIcon name={s.icon} className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display font-bold text-navy-deep">{s.title}</h3>
                  <Badge>{s.isActive ? "Active" : "Inactive"}</Badge>
                </div>
                <p className="line-clamp-2 text-sm text-muted">{s.shortDescription}</p>
                <p className="text-xs text-muted">/services#{s.slug}</p>
              </div>
              <div className="flex items-center gap-1">
                <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-2 text-muted hover:bg-mist disabled:opacity-30">
                  <ArrowUp className="size-4" />
                </button>
                <button aria-label="Move down" disabled={i === data.length - 1} onClick={() => move(i, 1)} className="rounded p-2 text-muted hover:bg-mist disabled:opacity-30">
                  <ArrowDown className="size-4" />
                </button>
                <button onClick={() => toggle(s)} className="rounded px-2 py-1.5 text-xs font-semibold text-navy hover:bg-mist">
                  {s.isActive ? "Disable" : "Enable"}
                </button>
                <button aria-label={`Edit ${s.title}`} onClick={() => open(s)} className="rounded p-2 text-navy hover:bg-mist">
                  <Pencil className="size-4" />
                </button>
                <button aria-label={`Delete ${s.title}`} onClick={() => remove(s)} className="rounded p-2 text-brand-red hover:bg-red-50">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?._id ? "Edit Service" : "New Service"}
        size="lg"
        footer={
          <>
            <button className="btn-outline !py-2" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn-red !py-2" onClick={save} disabled={saving || !editing?.title.trim()}>
              {saving && <Spinner />} Save Service
            </button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Title" htmlFor="svc-title">
              <input id="svc-title" className="field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </FormField>
            <FormField label="Anchor slug" htmlFor="svc-slug" hint="(auto from title if empty)">
              <input id="svc-slug" className="field" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
            </FormField>
            <FormField label="Icon" htmlFor="svc-icon">
              <select id="svc-icon" className="field" value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })}>
                {Object.keys(SERVICE_ICONS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="flex items-end">
              <Toggle checked={editing.isActive} onChange={(v) => setEditing({ ...editing, isActive: v })} label="Show on website" />
            </div>
            <FormField label="Short description (cards)" htmlFor="svc-short" className="md:col-span-2">
              <textarea id="svc-short" rows={3} className="field" value={editing.shortDescription} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} />
            </FormField>
            <FormField label="Full description (Services page)" htmlFor="svc-desc" className="md:col-span-2">
              <textarea id="svc-desc" rows={5} className="field" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>
            <FormField label="Included items" htmlFor="svc-features" hint="(one per line)" className="md:col-span-2">
              <textarea id="svc-features" rows={5} className="field" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
            </FormField>
            <div className="md:col-span-2">
              <LocalImageField label="Service image" folder="pages" value={editing.image} onChange={(url) => setEditing({ ...editing, image: url })} />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
