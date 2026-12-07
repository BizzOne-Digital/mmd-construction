"use client";

import Link from "next/link";
import { CalendarClock, HardHat, MapPin } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { Badge, EmptyState, PageHeader, SkeletonRows } from "@/components/ui/kit";
import { formatDateTime, formatMoney } from "@/lib/utils";

type T = {
  _id: string; title: string; location: string; description: string; status: string; tradesRequired: string[]; bidDueDate: string | null;
  myBid: { status: string; amount: number } | null;
};

export default function PortalTenders() {
  const { data, loading } = useApi<T[]>("/api/portal/projects");
  return (
    <>
      <PageHeader title="Tenders" description="Projects MMD Construction has opened for trade bids." />
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No tenders available" message="New tenders will appear here when MMD Construction opens them for bidding." />
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {data.map((t) => (
            <li key={t._id}>
              <Link href={`/portal/projects/${t._id}`} className="block h-full rounded-lg border border-line bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-navy-deep">{t.title}</h2>
                  <Badge>{t.status}</Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-4" /> {t.location || "Location TBA"}
                </p>
                {t.tradesRequired.length > 0 && (
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
                    <HardHat className="mt-0.5 size-4 shrink-0" /> {t.tradesRequired.join(", ")}
                  </p>
                )}
                {t.description && <p className="mt-3 line-clamp-2 text-sm text-ink/80">{t.description}</p>}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm">
                  <span className="flex items-center gap-1.5 text-muted">
                    <CalendarClock className="size-4" /> Closes {t.bidDueDate ? formatDateTime(t.bidDueDate) : "TBA"}
                  </span>
                  {t.myBid ? (
                    <span className="font-semibold text-navy">
                      Your bid: {formatMoney(t.myBid.amount)} · {t.myBid.status}
                    </span>
                  ) : (
                    <span className="font-semibold text-brand-red">No bid submitted</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
