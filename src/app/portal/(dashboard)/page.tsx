"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, FileText, Gavel, MessageSquare, FolderKanban, Megaphone } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { Badge, EmptyState, PageHeader, Panel, SkeletonRows } from "@/components/ui/kit";
import { formatBytes, formatDate, formatDateTime, formatMoney } from "@/lib/utils";

type Overview = {
  user: { name: string; companyName: string };
  open: { _id: string; title: string; location: string; tradesRequired: string[]; bidDueDate: string | null; announcement?: string }[];
  bids: { _id: string; amount: number; status: string; submittedAt: string; projectId: { _id: string; title: string; status: string } }[];
  documents: { _id: string; title: string; category: string; size: number; createdAt: string; storageId: string; projectId: { title: string } }[];
  unread: number;
  tenderCount: number;
};

export default function TradeDashboard() {
  const { data, loading, error } = useApi<Overview>("/api/portal/overview");
  if (loading && !data) return <SkeletonRows rows={8} />;
  if (error || !data) return <EmptyState title="Unable to load your dashboard" message={error ?? undefined} />;
  const announcements = data.open.filter((p) => p.announcement?.trim());

  return (
    <>
      <PageHeader title={`Welcome, ${data.user.name.split(" ")[0]}`} description={data.user.companyName ? `${data.user.companyName} · Trade Portal` : "MMD Construction Trade Portal"} />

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
          { label: "Open tenders", value: data.open.length, icon: FolderKanban, href: "/portal/projects" },
          { label: "My bids", value: data.bids.length, icon: Gavel, href: "/portal/projects" },
          { label: "Unread answers", value: data.unread, icon: MessageSquare, href: "/portal/messages" },
        ].map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="flex items-center gap-4 rounded-lg border border-line bg-white p-5 shadow-card transition hover:shadow-lift">
              <span className={`inline-flex size-12 items-center justify-center rounded-lg ${c.label === "Unread answers" && c.value ? "bg-brand-red/10 text-brand-red" : "bg-mist text-navy"}`}>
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

      {data.tenderCount === 0 ? (
        <EmptyState title="No tenders available yet" message="When MMD Construction opens a project for bidding, it will appear here." />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Panel title="Open for Bids" actions={<Link href="/portal/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">All tenders <ArrowRight className="size-3.5" /></Link>} bodyClass="p-0">
            {data.open.length === 0 ? (
              <p className="p-5 text-sm text-muted">No tenders are open right now.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.open.map((t) => (
                  <li key={t._id}>
                    <Link href={`/portal/projects/${t._id}`} className="block px-5 py-4 hover:bg-mist">
                      <p className="font-display font-bold text-navy-deep">{t.title}</p>
                      <p className="text-xs text-muted">
                        {t.location || "Location TBA"}
                        {t.tradesRequired.length ? ` · ${t.tradesRequired.join(", ")}` : ""}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-brand-red">
                        <CalendarClock className="size-3.5" /> Closes {t.bidDueDate ? formatDateTime(t.bidDueDate) : "TBA"}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="My Bids" bodyClass="p-0">
            {data.bids.length === 0 ? (
              <p className="p-5 text-sm text-muted">You have not submitted any bids yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.bids.map((b) => (
                  <li key={b._id}>
                    <Link href={`/portal/projects/${b.projectId._id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-mist">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">{b.projectId.title}</span>
                        <span className="block text-xs text-muted">
                          {formatMoney(b.amount)} · {formatDate(b.submittedAt)}
                        </span>
                      </span>
                      <Badge>{b.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Recent Tender Documents" actions={<Link href="/portal/documents" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">All <ArrowRight className="size-3.5" /></Link>} bodyClass="p-0">
            {data.documents.length === 0 ? (
              <p className="p-5 text-sm text-muted">No documents posted yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.documents.map((d) => (
                  <li key={d._id}>
                    <a href={`/api/private-files/${d.storageId}?download=1`} className="flex items-center gap-3 px-5 py-3 hover:bg-mist">
                      <FileText className="size-4 text-navy" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{d.title}</span>
                        <span className="block truncate text-xs text-muted">
                          {d.projectId?.title} · {d.category} · {formatBytes(d.size)}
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
