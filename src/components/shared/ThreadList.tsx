"use client";

import { cn, formatDate } from "@/lib/utils";

export type ThreadSummary = { projectId: string; title: string; customers?: string; last: { body: string; createdAt: string; fromAdmin: boolean } | null; unread: number; count: number };

export function ThreadList({ threads, active, onSelect }: { threads: ThreadSummary[]; active: string | null; onSelect: (id: string) => void }) {
  return (
    <ul className="divide-y divide-line">
      {threads.map((t) => (
        <li key={t.projectId}>
          <button type="button" onClick={() => onSelect(t.projectId)} className={cn("w-full px-4 py-3.5 text-left transition", active === t.projectId ? "bg-navy/5" : "hover:bg-mist")} aria-current={active === t.projectId}>
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-ink">{t.title}</p>
              {t.unread > 0 && <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand-red px-1.5 text-[11px] font-bold text-white">{t.unread}</span>}
            </div>
            {t.customers && <p className="truncate text-xs text-muted">{t.customers}</p>}
            <p className="mt-0.5 truncate text-xs text-muted">{t.last ? `${formatDate(t.last.createdAt)} · ${t.last.body}` : "No messages yet"}</p>
          </button>
        </li>
      ))}
    </ul>
  );
}
