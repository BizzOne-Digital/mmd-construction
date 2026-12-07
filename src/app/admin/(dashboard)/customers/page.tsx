"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { KeyRound, Pencil, Plus, UserPlus } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/client-api";
import { Badge, EmptyState, FormField, Modal, PageHeader, Pagination, SearchInput, SkeletonRows, Spinner, Toggle, useConfirm } from "@/components/ui/kit";
import { TRADE_CATEGORIES } from "@/config/site";
import { AccessLinkNotice, type AccessLink } from "@/components/admin/AccessLinkNotice";
import { MultiSelect } from "@/components/admin/MultiSelect";
import { formatDate } from "@/lib/utils";

type Customer = { _id: string; name: string; email: string; companyName: string; trade?: string; phone: string; isActive: boolean; lastLoginAt: string | null; createdAt: string; accountSetup: boolean; projectCount: number };
type Res = { items: Customer[]; total: number; page: number; pages: number };
type ProjectOpt = { _id: string; title: string; status: string };
type Form = { name: string; email: string; companyName: string; trade: string; phone: string; projectIds: string[]; isActive: boolean };
const EMPTY: Form = { name: "", email: "", companyName: "", trade: "", phone: "", projectIds: [], isActive: true };

export default function Page() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <CustomersAdmin />
    </Suspense>
  );
}

function CustomersAdmin() {
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useApi<Res>(`/api/admin/customers?q=${encodeURIComponent(q)}&page=${page}`);
  const projects = useApi<ProjectOpt[]>("/api/admin/customer-projects?all=1");
  const confirm = useConfirm();
  const [editing, setEditing] = useState<(Form & { _id?: string }) | null>(null);
  const [access, setAccess] = useState<AccessLink | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- open the create dialog when deep-linked with ?new=1
    if (params.get("new") === "1") setEditing({ ...EMPTY });
  }, [params]);

  async function openEdit(c: Customer) {
    setAccess(null);
    try {
      const d = await api<{ projects: { _id: string }[] }>(`/api/admin/customers/${c._id}`);
      setEditing({ _id: c._id, name: c.name, email: c.email, companyName: c.companyName, trade: c.trade ?? "", phone: c.phone, isActive: c.isActive, projectIds: d.projects.map((p) => p._id) });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing._id) {
        const { _id, ...body } = editing;
        await api(`/api/admin/customers/${_id}`, { method: "PATCH", body });
        toast.success("Trade updated");
        setEditing(null);
      } else {
        const { isActive: _a, ...body } = editing;
        void _a;
        const res = await api<{ id: string; access: AccessLink }>("/api/admin/customers", { body });
        toast.success("Trade account created");
        setAccess(res.access);
        setEditing(null);
      }
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function sendAccess(c: { _id: string; name: string; accountSetup?: boolean }) {
    const ok = await confirm({
      title: c.accountSetup ? "Send password reset link?" : "Send account setup invitation?",
      message: `A secure single-use link will be generated for ${c.name}. Any previous unused links will stop working.`,
      confirmLabel: "Generate link",
    });
    if (!ok) return;
    try {
      setAccess(await api<AccessLink>(`/api/admin/customers/${c._id}/access`, { method: "POST" }));
      setEditing(null);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const projectOptions = (projects.data ?? []).map((p) => ({ id: p._id, label: p.title, sub: p.status }));

  return (
    <>
      <PageHeader
        title="Trades"
        description="Trade and subcontractor accounts for the Trade Portal. Accounts are created by administrators only."
        actions={
          <button className="btn-red !py-2" onClick={() => (setAccess(null), setEditing({ ...EMPTY }))}>
            <UserPlus className="size-4" /> New Trade
          </button>
        }
      />
      {access && (
        <div className="mb-5">
          <AccessLinkNotice access={access} />
        </div>
      )}
      <div className="mb-4">
        <SearchInput value={q} onChange={(v) => (setQ(v), setPage(1))} placeholder="Search trades..." />
      </div>
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.items.length ? (
        <EmptyState title="No trades yet" message="Create a trade account to let them view tenders and submit bids." action={<button className="btn-navy !py-2" onClick={() => setEditing({ ...EMPTY })}><Plus className="size-4" /> New Trade</button>} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Trade</th>
                  <th className="px-4 py-3">Invited</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Last login</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((c) => (
                  <tr key={c._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-deep">{c.name}</p>
                      <p className="text-xs text-muted">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{c.companyName || "—"}</td>
                    <td className="px-4 py-3 text-muted">{c.trade || "—"}</td>
                    <td className="px-4 py-3">{c.projectCount}</td>
                    <td className="space-x-1 px-4 py-3">
                      <Badge>{c.isActive ? "Active" : "Inactive"}</Badge>
                      {!c.accountSetup && <Badge tone="Pending">Invite pending</Badge>}
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(c.lastLoginAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="rounded p-2 text-navy hover:bg-mist" aria-label={`Send access link to ${c.name}`} title={c.accountSetup ? "Reset access" : "Send invitation"} onClick={() => sendAccess(c)} disabled={!c.isActive}>
                        <KeyRound className="size-4" />
                      </button>
                      <button className="rounded p-2 text-navy hover:bg-mist" aria-label={`Edit ${c.name}`} onClick={() => openEdit(c)}>
                        <Pencil className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?._id ? "Edit Trade" : "New Trade"}
        description={editing?._id ? undefined : "A secure setup link will be generated. No password is ever set by administrators."}
        size="lg"
        footer={
          <>
            <button className="btn-outline !py-2" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn-red !py-2" onClick={save} disabled={saving || !editing?.name.trim() || !editing?.email.trim()}>
              {saving && <Spinner />} {editing?._id ? "Save Changes" : "Create & Generate Invite"}
            </button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Full name" htmlFor="c-name">
              <input id="c-name" className="field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </FormField>
            <FormField label="Email" htmlFor="c-email">
              <input id="c-email" type="email" className="field" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
            </FormField>
            <FormField label="Company" htmlFor="c-company">
              <input id="c-company" className="field" value={editing.companyName} onChange={(e) => setEditing({ ...editing, companyName: e.target.value })} />
            </FormField>
            <FormField label="Trade" htmlFor="c-trade">
              <select id="c-trade" className="field" value={editing.trade} onChange={(e) => setEditing({ ...editing, trade: e.target.value })}>
                <option value="">Select trade</option>
                {TRADE_CATEGORIES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Phone" htmlFor="c-phone">
              <input id="c-phone" className="field" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
            </FormField>
            <div className="md:col-span-2">
              <MultiSelect label="Invited to tenders (only needed for invite-only tenders)" options={projectOptions} value={editing.projectIds} onChange={(v) => setEditing({ ...editing, projectIds: v })} empty="No tenders yet. Create one under Tenders & Bids." />
            </div>
            {editing._id && (
              <div className="space-y-4 rounded-md bg-mist p-4 md:col-span-2">
                <Toggle checked={editing.isActive} onChange={(v) => setEditing({ ...editing, isActive: v })} label="Account active" description="Deactivating signs the trade out immediately and blocks access." />
                <button type="button" className="btn-outline !py-2" onClick={() => sendAccess({ _id: editing._id!, name: editing.name })}>
                  <KeyRound className="size-4" /> Generate secure access link
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
