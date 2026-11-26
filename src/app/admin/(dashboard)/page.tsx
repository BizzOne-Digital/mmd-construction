"use client";

import Link from "next/link";
import { Building2, FolderKanban, Inbox, MailWarning, MessageSquare, Plus, Sparkles, Users, ArrowRight, type LucideIcon } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { Badge, EmptyState, PageHeader, Panel, SkeletonRows } from "@/components/ui/kit";
import { useSessionUser } from "@/components/admin/DashboardShell";
import { formatDate, formatDateTime } from "@/lib/utils";

type Stats = {
  totals: { totalInquiries: number; newInquiries: number; portfolio: number; activeProjects: number; customers: number; pendingMessages: number };
  recentInquiries: { _id: string; fullName: string; companyName?: string; projectType: string; requiredService: string; status: string; createdAt: string }[];
  recentUpdates: { _id: string; title: string; publishedAt: string; projectId?: { _id: string; title: string } }[];
  activity: { _id: string; actorName: string; action: string; entity: string; summary: string; createdAt: string }[];
  recentCustomers: { _id: string; name: string; companyName?: string; isActive: boolean; lastLoginAt?: string }[];
};

export default function AdminDashboard() {
  const user = useSessionUser();
  const { data, loading, error } = useApi<Stats>("/api/admin/stats");

  const cards: { label: string; value?: number; icon: LucideIcon; href: string; accent?: boolean }[] = [
    { label: "Total Inquiries", value: data?.totals.totalInquiries, icon: Inbox, href: "/admin/inquiries" },
    { label: "New Inquiries", value: data?.totals.newInquiries, icon: Sparkles, href: "/admin/inquiries?status=New", accent: true },
    { label: "Portfolio Projects", value: data?.totals.portfolio, icon: Building2, href: "/admin/projects" },
    { label: "Active Customer Projects", value: data?.totals.activeProjects, icon: FolderKanban, href: "/admin/customer-projects" },
    { label: "Registered Customers", value: data?.totals.customers, icon: Users, href: "/admin/customers" },
    { label: "Unread Customer Messages", value: data?.totals.pendingMessages, icon: MailWarning, href: "/admin/messages", accent: (data?.totals.pendingMessages ?? 0) > 0 },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Here is what is happening across the website and client projects."
        actions={
          <>
            <Link href="/admin/customer-projects?new=1" className="btn-navy !py-2">
              <Plus className="size-4" /> New Customer Project
            </Link>
            <Link href="/admin/projects?new=1" className="btn-outline !py-2">
              <Plus className="size-4" /> Portfolio Project
            </Link>
          </>
        }
      />
      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="group flex items-center gap-4 rounded-lg border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className={`inline-flex size-12 items-center justify-center rounded-lg ${c.accent ? "bg-brand-red/10 text-brand-red" : "bg-mist text-navy"}`}>
                <c.icon className="size-6" />
              </span>
              <div className="flex-1">
                <p className="text-sm text-muted">{c.label}</p>
                {loading ? <div className="skeleton mt-1 h-7 w-16" /> : <p className="font-display text-2xl font-extrabold text-navy-deep">{c.value ?? 0}</p>}
              </div>
              <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-navy" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Recent Inquiries" actions={<Link href="/admin/inquiries" className="text-sm font-semibold text-navy hover:underline">View all</Link>} bodyClass="p-0">
          {loading ? (
            <SkeletonRows className="p-5" />
          ) : !data?.recentInquiries.length ? (
            <div className="p-5">
              <EmptyState title="No inquiries yet" message="Quote requests from the Contact page will appear here." />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentInquiries.map((i) => (
                <li key={i._id}>
                  <Link href={`/admin/inquiries?id=${i._id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-mist">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {i.fullName} {i.companyName && <span className="font-normal text-muted">· {i.companyName}</span>}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {i.projectType} · {i.requiredService} · {formatDate(i.createdAt)}
                      </p>
                    </div>
                    <Badge>{i.status}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent Activity" bodyClass="p-0">
          {loading ? (
            <SkeletonRows className="p-5" rows={4} />
          ) : !data?.activity.length ? (
            <p className="p-5 text-sm text-muted">No activity recorded yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.activity.map((a) => (
                <li key={a._id} className="px-5 py-3">
                  <p className="text-sm text-ink">
                    <span className="font-semibold">{a.actorName}</span> {a.action.replace(/-/g, " ")} {a.entity.replace(/-/g, " ")}
                  </p>
                  {a.summary && <p className="truncate text-xs text-muted">{a.summary}</p>}
                  <p className="text-[11px] text-muted">{formatDateTime(a.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent Project Updates" actions={<Link href="/admin/customer-projects" className="text-sm font-semibold text-navy hover:underline">Projects</Link>} bodyClass="p-0">
          {loading ? (
            <SkeletonRows className="p-5" rows={3} />
          ) : !data?.recentUpdates.length ? (
            <p className="p-5 text-sm text-muted">No project updates published yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentUpdates.map((u) => (
                <li key={u._id}>
                  <Link href={`/admin/customer-projects/${u.projectId?._id}`} className="block px-5 py-3 hover:bg-mist">
                    <p className="text-sm font-semibold text-ink">{u.title}</p>
                    <p className="text-xs text-muted">
                      {u.projectId?.title} · {formatDate(u.publishedAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Customers" actions={<Link href="/admin/customers" className="text-sm font-semibold text-navy hover:underline">Manage</Link>} bodyClass="p-0">
          {loading ? (
            <SkeletonRows className="p-5" rows={3} />
          ) : !data?.recentCustomers.length ? (
            <p className="p-5 text-sm text-muted">No customer accounts yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentCustomers.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{c.name}</p>
                    <p className="truncate text-xs text-muted">{c.companyName || "—"} · Last login {formatDate(c.lastLoginAt)}</p>
                  </div>
                  <Badge>{c.isActive ? "Active" : "Inactive"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Quick Actions" className="mt-6">
        <div className="flex flex-wrap gap-2">
          {[
            ["/admin/pages", "Edit homepage content"],
            ["/admin/inquiries?status=New", "Review new inquiries"],
            ["/admin/customers?new=1", "Invite a customer"],
            ["/admin/documents", "Upload a document"],
            ["/admin/messages", "Open messages"],
            ["/admin/settings", "Update contact details"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex items-center gap-2 rounded-md border border-line px-3.5 py-2 text-sm font-semibold text-navy hover:border-navy hover:bg-mist">
              {label === "Open messages" && <MessageSquare className="size-4" />}
              {label}
            </Link>
          ))}
        </div>
      </Panel>
    </>
  );
}
