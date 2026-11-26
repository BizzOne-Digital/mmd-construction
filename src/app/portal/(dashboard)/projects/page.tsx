"use client";

import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { Badge, EmptyState, PageHeader, Progress, SkeletonRows } from "@/components/ui/kit";
import { formatDate } from "@/lib/utils";

type P = { _id: string; title: string; location: string; description: string; status: string; progress: number; startDate: string | null; estimatedCompletionDate: string | null };

export default function PortalProjects() {
  const { data, loading } = useApi<P[]>("/api/portal/projects");
  return (
    <>
      <PageHeader title="My Projects" description="Projects MMD Construction has shared with your account." />
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No projects yet" message="Your projects will appear here once assigned by MMD Construction." />
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {data.map((p) => (
            <li key={p._id}>
              <Link href={`/portal/projects/${p._id}`} className="block h-full rounded-lg border border-line bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-navy-deep">{p.title}</h2>
                  <Badge>{p.status}</Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-4" /> {p.location || "—"}
                </p>
                {p.description && <p className="mt-3 line-clamp-2 text-sm text-ink/80">{p.description}</p>}
                <div className="mt-5 flex items-center gap-3">
                  <Progress value={p.progress} />
                  <span className="text-sm font-bold text-navy">{p.progress}%</span>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                  <Calendar className="size-3.5" /> Start {formatDate(p.startDate)} · Est. completion {formatDate(p.estimatedCompletionDate)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
