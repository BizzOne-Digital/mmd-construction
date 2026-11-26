"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, FileText, FolderKanban, MessageSquare, Megaphone } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { Badge, EmptyState, PageHeader, Panel, Progress, SkeletonRows } from "@/components/ui/kit";
import { formatBytes, formatDate } from "@/lib/utils";

type Overview = {
  user: { name: string; companyName: string };
  projects: { _id: string; title: string; location: string; status: string; progress: number; estimatedCompletionDate: string | null; announcement?: string }[];
  updates: { _id: string; title: string; description: string; publishedAt: string; projectId: { _id: string; title: string } }[];
  documents: { _id: string; title: string; category: string; size: number; createdAt: string; storageId: string; projectId: { title: string } }[];
  unread: number;
  upcoming: { title: string; dueDate: string | null; status: string; projectId: string; projectTitle: string }[];
};

export default function PortalDashboard() {
  const { data, loading, error } = useApi<Overview>("/api/portal/overview");
  if (loading && !data) return <SkeletonRows rows={8} />;
  if (error || !data) return <EmptyState title="Unable to load your dashboard" message={error ?? undefined} />;
  const announcements = data.projects.filter((p) => p.announcement?.trim());

  return (
    <>
      <PageHeader title={`Welcome, ${data.user.name.split(" ")[0]}`} description={data.user.companyName ? `${data.user.companyName} · Customer Portal` : "Your MMD Construction project portal"} />

      {announcements.map((p) => (
        <div key={p._id} className="mb-4 flex gap-3 rounded-lg border border-navy/15 bg-navy/5 p-4">
          <Megaphone className="mt-0.5 size-5 shrink-0 text-brand-red" />
          <div>
            <p className="text-sm font-semibold text-navy-deep">{p.title}</p>
            <p className="whitespace-pre-line text-sm text-ink/80">{p.announcement}</p>
          </div>
        </div>
      ))}

      <ul className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active projects", value: data.projects.length, icon: FolderKanban, href: "/portal/projects" },
          { label: "Unread messages", value: data.unread, icon: MessageSquare, href: "/portal/messages" },
          { label: "Recent documents", value: data.documents.length, icon: FileText, href: "/portal/documents" },
        ].map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="flex items-center gap-4 rounded-lg border border-line bg-white p-5 shadow-card transition hover:shadow-lift">
              <span className={`inline-flex size-12 items-center justify-center rounded-lg ${c.label === "Unread messages" && c.value ? "bg-brand-red/10 text-brand-red" : "bg-mist text-navy"}`}>
                <c.icon className="size-6" />
              </span>
              <div>
                <p className="text-sm text-muted">{c.label}</p>
                <p className="font-display text-2xl font-extrabold text-navy-deep">{c.value}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {data.projects.length === 0 ? (
        <EmptyState title="No projects assigned yet" message="Once MMD Construction assigns a project to your account, its progress will appear here." />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Panel title="My Projects" bodyClass="p-0">
            <ul className="divide-y divide-line">
              {data.projects.map((p) => (
                <li key={p._id}>
                  <Link href={`/portal/projects/${p._id}`} className="block px-5 py-4 hover:bg-mist">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-navy-deep">{p.title}</p>
                        <p className="text-xs text-muted">
                          {p.location || "—"} · Est. completion {formatDate(p.estimatedCompletionDate)}
                        </p>
                      </div>
                      <Badge>{p.status}</Badge>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <Progress value={p.progress} />
                      <span className="text-sm font-bold text-navy">{p.progress}%</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Upcoming Milestones" bodyClass="p-0">
            {data.upcoming.length === 0 ? (
              <p className="p-5 text-sm text-muted">No upcoming milestones.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.upcoming.map((m, i) => (
                  <li key={i} className="flex gap-3 px-5 py-3">
                    <CalendarClock className="mt-0.5 size-4 shrink-0 text-brand-red" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{m.title}</p>
                      <p className="text-xs text-muted">
                        {m.projectTitle} · {m.dueDate ? formatDate(m.dueDate) : "Date TBD"} · {m.status}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Recent Updates" bodyClass="p-0">
            {data.updates.length === 0 ? (
              <p className="p-5 text-sm text-muted">No updates posted yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.updates.map((u) => (
                  <li key={u._id}>
                    <Link href={`/portal/projects/${u.projectId._id}`} className="block px-5 py-3 hover:bg-mist">
                      <p className="text-sm font-semibold text-ink">{u.title}</p>
                      <p className="line-clamp-1 text-xs text-muted">
                        {u.projectId.title} · {formatDate(u.publishedAt)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Recent Documents" actions={<Link href="/portal/documents" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">All <ArrowRight className="size-3.5" /></Link>} bodyClass="p-0">
            {data.documents.length === 0 ? (
              <p className="p-5 text-sm text-muted">No documents shared yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.documents.map((d) => (
                  <li key={d._id}>
                    <a href={`/api/private-files/${d.storageId}?download=1`} className="flex items-center gap-3 px-5 py-3 hover:bg-mist">
                      <FileText className="size-4 text-navy" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{d.title}</span>
                        <span className="block truncate text-xs text-muted">
                          {d.category} · {formatBytes(d.size)}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
