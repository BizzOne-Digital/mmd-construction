"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useApi } from "@/hooks/use-api";
import { EmptyState, PageHeader, SkeletonRows } from "@/components/ui/kit";
import { MessageThread, type ThreadMessage } from "@/components/shared/MessageThread";
import { ThreadList, type ThreadSummary } from "@/components/shared/ThreadList";

export default function Page() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <PortalMessages />
    </Suspense>
  );
}

function PortalMessages() {
  const params = useSearchParams();
  const router = useRouter();
  const { data, loading, reload } = useApi<ThreadSummary[]>("/api/portal/messages");
  const active = params.get("project") ?? (data?.length === 1 ? data[0].projectId : null);

  useEffect(() => {
    if (active) {
      const t = setTimeout(reload, 1000);
      return () => clearTimeout(t);
    }
  }, [active, reload]);

  return (
    <>
      <PageHeader title="Messages" description="Message the MMD Construction team about your projects." />
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No projects to message about" message="Messaging becomes available once a project is assigned to your account." />
      ) : (
        <div className="grid overflow-hidden rounded-lg border border-line bg-white shadow-card lg:grid-cols-[300px_1fr]">
          <aside className="border-b border-line lg:border-b-0 lg:border-r">
            <ThreadList threads={data} active={active} onSelect={(id) => router.replace(`/portal/messages?project=${id}`, { scroll: false })} />
          </aside>
          <section>
            {active ? (
              <>
                <header className="border-b border-line px-5 py-3">
                  <h2 className="font-display font-bold text-navy-deep">{data.find((t) => t.projectId === active)?.title ?? "Conversation"}</h2>
                </header>
                <MessageThread
                  loadUrl={`/api/portal/messages/${active}`}
                  sendUrl={`/api/portal/messages/${active}`}
                  emptyText="No messages yet. Ask a question or share an update with the team."
                  map={(raw) => raw as ThreadMessage[]}
                />
              </>
            ) : (
              <p className="p-10 text-center text-sm text-muted">Select a project to view the conversation.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
